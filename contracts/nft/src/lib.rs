#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String,
};

#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Owner,
    Name,
    Symbol,
    TokenURI(u64),
    TokenOwner(u64),
    TokenApproval(u64),
    BalanceOf(Address),
    TotalSupply,
    NextTokenId,
}

#[contract]
pub struct NFTContract;

#[contractimpl]
impl NFTContract {
    pub fn initialize(env: Env, admin: Address, name: String, symbol: String) {
        if env.storage().instance().has(&DataKey::Owner) {
            panic!("Already initialized");
        }

        admin.require_auth();

        env.storage().instance().set(&DataKey::Owner, &admin);
        env.storage().instance().set(&DataKey::Name, &name);
        env.storage().instance().set(&DataKey::Symbol, &symbol);
        env.storage().instance().set(&DataKey::TotalSupply, &0u64);
        env.storage().instance().set(&DataKey::NextTokenId, &1u64);

        env.events().publish(
            (symbol_short!("init"),),
            (admin.clone(), name, symbol),
        );
    }

    pub fn mint(env: Env, to: Address, token_uri: String) -> u64 {
        to.require_auth();

        let owner: Address = env.storage().instance().get(&DataKey::Owner).unwrap();
        owner.require_auth();

        let token_id: u64 = env.storage().instance().get(&DataKey::NextTokenId).unwrap();
        let total_supply: u64 = env.storage().instance().get(&DataKey::TotalSupply).unwrap();

        env.storage()
            .persistent()
            .set(&DataKey::TokenOwner(token_id), &to);
        env.storage()
            .persistent()
            .set(&DataKey::TokenURI(token_id), &token_uri);

        let current_balance = Self::balance_of(env.clone(), to.clone());
        env.storage()
            .persistent()
            .set(&DataKey::BalanceOf(to.clone()), &(current_balance + 1));

        env.storage()
            .instance()
            .set(&DataKey::TotalSupply, &(total_supply + 1));
        env.storage()
            .instance()
            .set(&DataKey::NextTokenId, &(token_id + 1));

        env.events().publish(
            (symbol_short!("mint"),),
            (to.clone(), token_id, token_uri),
        );

        token_id
    }

    pub fn transfer(env: Env, from: Address, to: Address, token_id: u64) {
        from.require_auth();

        let current_owner: Address = env
            .storage()
            .persistent()
            .get(&DataKey::TokenOwner(token_id))
            .unwrap_or_else(|| panic!("Token does not exist"));

        if current_owner != from {
            panic!("Not the token owner");
        }

        env.storage()
            .persistent()
            .set(&DataKey::TokenOwner(token_id), &to);

        env.storage()
            .persistent()
            .remove(&DataKey::TokenApproval(token_id));

        let from_balance = Self::balance_of(env.clone(), from.clone());
        let to_balance = Self::balance_of(env.clone(), to.clone());

        env.storage()
            .persistent()
            .set(&DataKey::BalanceOf(from.clone()), &(from_balance - 1));
        env.storage()
            .persistent()
            .set(&DataKey::BalanceOf(to.clone()), &(to_balance + 1));

        env.events()
            .publish((symbol_short!("transfer"),), (from, to.clone(), token_id));
    }

    pub fn approve(env: Env, owner: Address, approved: Address, token_id: u64) {
        owner.require_auth();

        let current_owner: Address = env
            .storage()
            .persistent()
            .get(&DataKey::TokenOwner(token_id))
            .unwrap_or_else(|| panic!("Token does not exist"));

        if current_owner != owner {
            panic!("Not the token owner");
        }

        env.storage()
            .persistent()
            .set(&DataKey::TokenApproval(token_id), &approved);

        env.events().publish(
            (symbol_short!("approve"),),
            (owner, approved.clone(), token_id),
        );
    }

    pub fn burn(env: Env, owner: Address, token_id: u64) {
        owner.require_auth();

        let current_owner: Address = env
            .storage()
            .persistent()
            .get(&DataKey::TokenOwner(token_id))
            .unwrap_or_else(|| panic!("Token does not exist"));

        if current_owner != owner {
            panic!("Not the token owner");
        }

        let total_supply: u64 = env.storage().instance().get(&DataKey::TotalSupply).unwrap();
        let owner_balance = Self::balance_of(env.clone(), owner.clone());

        env.storage()
            .persistent()
            .remove(&DataKey::TokenOwner(token_id));
        env.storage()
            .persistent()
            .remove(&DataKey::TokenURI(token_id));
        env.storage()
            .persistent()
            .remove(&DataKey::TokenApproval(token_id));

        env.storage()
            .persistent()
            .set(&DataKey::BalanceOf(owner.clone()), &(owner_balance - 1));
        env.storage()
            .instance()
            .set(&DataKey::TotalSupply, &(total_supply - 1));

        env.events()
            .publish((symbol_short!("burn"),), (owner, token_id));
    }

    pub fn owner_of(env: Env, token_id: u64) -> Address {
        env.storage()
            .persistent()
            .get(&DataKey::TokenOwner(token_id))
            .unwrap_or_else(|| panic!("Token does not exist"))
    }

    pub fn token_uri(env: Env, token_id: u64) -> String {
        env.storage()
            .persistent()
            .get(&DataKey::TokenURI(token_id))
            .unwrap_or_else(|| panic!("Token does not exist"))
    }

    pub fn balance_of(env: Env, owner: Address) -> u64 {
        env.storage()
            .persistent()
            .get(&DataKey::BalanceOf(owner))
            .unwrap_or(0)
    }

    pub fn total_supply(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::TotalSupply)
            .unwrap_or(0)
    }

    pub fn name(env: Env) -> String {
        env.storage().instance().get(&DataKey::Name).unwrap()
    }

    pub fn symbol(env: Env) -> String {
        env.storage().instance().get(&DataKey::Symbol).unwrap()
    }

    pub fn get_approved(env: Env, token_id: u64) -> Option<Address> {
        env.storage()
            .persistent()
            .get(&DataKey::TokenApproval(token_id))
    }
}

#[cfg(test)]
mod test;
