use crate::{
    Result,
    lnbits::extension::{host as wit, utils_lightning as lightning},
};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::{Value, json};

pub fn id(prefix: &str) -> String {
    wit::random_id(&wit::RandomIdRequest {
        prefix: prefix.into(),
    })
    .id
}

pub fn now() -> u64 {
    wit::now().timestamp
}

pub struct Storage {
    tx_id: Option<String>,
}

pub const DB: Storage = Storage { tx_id: None };

pub fn transaction<T>(work: impl FnOnce(&Storage) -> Result<T>) -> Result<T> {
    let tx = wit::storage_start_transaction();
    let db = Storage {
        tx_id: Some(tx.tx_id.clone()),
    };
    let value = match work(&db) {
        Ok(value) => value,
        Err(error) => {
            wit::storage_rollback_transaction(&tx);
            return Err(error);
        }
    };
    if !wit::storage_commit_transaction(&tx).ok {
        return Err("Could not commit changes.");
    }
    Ok(value)
}

impl Storage {
    // Re-read the exact state used for the decision after acquiring the
    // transaction lock. Never let a delayed response replace a newer record.
    pub fn change<T: DeserializeOwned + Serialize + PartialEq>(
        &self,
        table: &str,
        id: &str,
        row: &mut T,
        update: impl FnOnce(&mut T),
    ) -> Result<()> {
        if self.get::<T>(table, id)? != *row {
            return Err("Record changed. Refresh and retry.");
        }
        update(row);
        self.set(table, row)
    }
    pub fn get<T: DeserializeOwned>(&self, table: &str, id: &str) -> Result<T> {
        self.find(table, id)?.ok_or("Record not found.")
    }

    pub fn find<T: DeserializeOwned>(&self, table: &str, id: &str) -> Result<Option<T>> {
        let row = wit::storage_get(&wit::StorageGetRequest {
            table: table.into(),
            tx_id: self.tx_id.clone(),
            id: id.into(),
        });
        row.data_json
            .map(|data| serde_json::from_str(&data).map_err(|_| "Invalid stored row."))
            .transpose()
    }

    pub fn set(&self, table: &str, row: &impl Serialize) -> Result<()> {
        let data_json = serde_json::to_string(row).map_err(|_| "Invalid row.")?;
        if !wit::storage_set(&wit::StorageSetRequest {
            table: table.into(),
            tx_id: self.tx_id.clone(),
            data_json,
        })
        .ok
        {
            return Err("Could not save record.");
        }
        Ok(())
    }

    pub fn remove(&self, table: &str, id: &str) -> Result<()> {
        if !wit::storage_delete(&wit::StorageDeleteRequest {
            table: table.into(),
            tx_id: self.tx_id.clone(),
            id: id.into(),
        })
        .ok
        {
            return Err("Could not delete record.");
        }
        Ok(())
    }

    pub fn list<T: DeserializeOwned>(&self, table: &str, filters: Value) -> Result<Vec<T>> {
        let mut rows = Vec::new();
        loop {
            let page = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
                table: table.into(),
                tx_id: self.tx_id.clone(),
                filters_json: filters.to_string(),
                search: String::new(),
                search_fields: vec![],
                sort_by: "id".into(),
                descending: false,
                limit: 200,
                offset: rows.len() as u32,
            });
            let batch: Vec<T> =
                serde_json::from_str(&page.rows_json).map_err(|_| "Invalid page.")?;
            let empty = batch.is_empty();
            rows.extend(batch);
            if rows.len() as u64 >= page.total {
                return Ok(rows);
            }
            if empty {
                return Err("Incomplete page.");
            }
        }
    }

    pub fn exists(&self, table: &str, id: &str) -> bool {
        wit::storage_get(&wit::StorageGetRequest {
            table: table.into(),
            tx_id: self.tx_id.clone(),
            id: id.into(),
        })
        .data_json
        .is_some()
    }
}

pub fn wallets() -> Vec<Value> {
    wit::list_user_wallets(&wit::WalletsRequest { wallet_type: None })
        .wallets
        .into_iter()
        .filter(|w| w.receiving_ready && matches!(w.wallet_type.as_str(), "lightning"))
        .map(|w| json!({"value":w.id,"label":w.name}))
        .collect()
}

pub fn invoice(
    source: &str,
    amount: u64,
    currency: &str,
    memo: &str,
    expiry: u32,
) -> Result<(String, String, u64)> {
    let inv = wit::create_invoice_public(&wit::InvoicePublicRequest {
        source_id: source.into(),
        amount: amount as f64,
        currency: currency.into(),
        memo: memo.into(),
        extra: vec![],
        description_hash: None,
        unhashed_description: None,
        expiry: Some(expiry),
    });
    let request = lightning::Bolt11Request {
        bolt11: inv.payment_request,
    };
    if lightning::invoice_payment_hash(&request).payment_hash != inv.payment_hash {
        return Err("Invoice hash mismatch.");
    }
    let msat = lightning::invoice_amount_msat(&request)
        .amount_msat
        .filter(|n| *n > 0 && *n <= i64::MAX as u64)
        .ok_or("Missing invoice amount.")?;
    if currency == "sat" && Some(msat) != amount.checked_mul(1000) {
        return Err("Invoice amount mismatch.");
    }
    Ok((inv.payment_hash, request.bolt11, msat))
}

pub fn status(hash: &str, source: &str) -> wit::InvoiceStatusResponse {
    wit::invoice_status(&wit::InvoiceStatusRequest {
        payment_hash: hash.into(),
        source_id: source.into(),
    })
}

pub fn schedule(game: &str) -> Result<()> {
    use crate::lnbits::extension::scheduler as jobs;
    // Keep an unavailable provider from aborting a different game's draw.
    // Reuse finished slots on authenticated creation because schedule
    // callbacks cannot remove themselves. Preserve administrator pauses.
    let list = jobs::list_schedules(&jobs::ListRequest {
        scope: "user".into(),
        limit: 100,
        offset: 0,
    });
    let jobs: Vec<Value> =
        serde_json::from_str(&list.schedules_json).map_err(|_| "Invalid schedule list.")?;
    let mut slot = None;
    for job in jobs
        .iter()
        .filter(|j| j["handler"] == "draw" && j["enabled"] == true)
    {
        let data: Value =
            serde_json::from_str(job["payload_json"].as_str().ok_or("Invalid schedule.")?)
                .map_err(|_| "Invalid job data.")?;
        if let Some(previous) = data["game"].as_str()
            && DB
                .find::<crate::model::Game>("games", previous)?
                .is_none_or(|g| g.completed)
        {
            slot = job["id"].as_str().map(str::to_owned);
            break;
        }
    }
    jobs::set_schedule(&jobs::Settings {
        id: slot,
        handler: "draw".into(),
        cron_expression: "* * * * *".into(),
        timezone: "UTC".into(),
        payload_json: json!({"game":game}).to_string(),
        enabled: true,
        scope: "user".into(),
    });
    Ok(())
}

pub fn offer(wallet: &str, address: &str, msat: u64) -> Result<(String, String)> {
    let response = wit::pay_lnurl(&wit::PayLnurlRequest {
        wallet_id: wallet.into(),
        lnurl: address.into(),
        amount: msat as f64 / 1000.0,
        currency: "sat".into(),
        comment: None,
        description: String::new(),
        max_sat: Some(msat.div_ceil(1000)),
        extra: vec![],
        fetch_only: true,
    });
    let bolt11 = response
        .payment_request
        .filter(|_| response.ok)
        .ok_or("No invoice. Check the wallet grant and destination.")?;
    let request = lightning::Bolt11Request { bolt11 };
    if lightning::invoice_amount_msat(&request).amount_msat != Some(msat) {
        return Err("Wrong invoice amount.");
    }
    let hash = lightning::invoice_payment_hash(&request).payment_hash;
    Ok((request.bolt11, hash))
}
