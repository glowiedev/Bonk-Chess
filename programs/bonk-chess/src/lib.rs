#![allow(unexpected_cfgs)]

pub mod constants;
pub mod errors;
pub mod instructions;
pub mod state;
pub mod util;

use anchor_lang::prelude::*;
use instructions::claim::*;
use instructions::delegate::*;
use instructions::initialize::*;
use instructions::join::*;
use instructions::move_piece::*;
use instructions::prize::*;
use instructions::profile::*;

declare_id!("bonkFP751RA7FYmw9rhTwT1ory1NqrG8Ku6SXbfsU5L");

#[program]
pub mod bonk_chess {
    use super::*;

    pub fn initialize(
        ctx: Context<Initialize>,
        game_seed: Pubkey,
        opponent: Option<Pubkey>,
    ) -> Result<()> {
        instructions::initialize::initialize(ctx, game_seed, opponent)
    }

    pub fn initialize_wager(
        ctx: Context<InitializeWager>,
        game_seed: Pubkey,
        wager_amount: u64,
        opponent: Option<Pubkey>,
    ) -> Result<()> {
        instructions::initialize::initialize_wager(ctx, game_seed, wager_amount, opponent)
    }

    pub fn join(ctx: Context<Join>) -> Result<()> {
        instructions::join::join(ctx)
    }

    pub fn join_wager(ctx: Context<JoinWager>) -> Result<()> {
        instructions::join::join_wager(ctx)
    }

    pub fn move_piece(ctx: Context<Move>, fen: String) -> Result<()> {
        instructions::move_piece::move_piece(ctx, fen)
    }

    pub fn capitulate(ctx: Context<Capitulate>) -> Result<()> {
        instructions::move_piece::capitulate(ctx)
    }

    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        instructions::claim::claim(ctx)
    }

    pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
        instructions::claim::cancel(ctx)
    }

    pub fn timeout(ctx: Context<Timeout>) -> Result<()> {
        instructions::claim::timeout(ctx)
    }

    pub fn update_delegate(ctx: Context<UpdateDelegate>, delegate: Pubkey) -> Result<()> {
        instructions::delegate::update_delegate(ctx, delegate)
    }

    pub fn initialize_profile(ctx: Context<InitializeProfile>) -> Result<()> {
        instructions::profile::initialize_profile(ctx)
    }

    pub fn update_handle(ctx: Context<UpdateHandle>, handle: String) -> Result<()> {
        instructions::profile::update_handle(ctx, handle)
    }

    pub fn verify(ctx: Context<Verify>, timestamp: u64) -> Result<()> {
        instructions::profile::verify(ctx, timestamp)
    }

    pub fn initialize_prize(ctx: Context<InitializePrize>) -> Result<()> {
        instructions::prize::initialize_prize(ctx)
    }

    pub fn distribute_prize(ctx: Context<DistributePrize>) -> Result<()> {
        instructions::prize::distribute_prize(ctx)
    }
}
