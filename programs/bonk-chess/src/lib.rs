#![allow(unexpected_cfgs)]

pub mod constants;
pub mod errors;
pub mod instructions;
pub mod state;
pub mod util;

use anchor_lang::prelude::*;
use instructions::claim::*;
use instructions::initialize::*;
use instructions::join::*;
use instructions::move_piece::*;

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

    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        instructions::claim::claim(ctx)
    }
}
