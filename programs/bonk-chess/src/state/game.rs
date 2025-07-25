use crate::constants::*;
use anchor_lang::prelude::*;

#[account]
pub struct Game {
    pub player_white: Pubkey,
    pub player_white_delegate: Pubkey,
    pub player_black: Pubkey,
    pub player_black_delegate: Pubkey,
    pub opponent: Option<Pubkey>,
    pub fen: String,
    pub status: GameStatus,
    pub last_move_timestamp: i64,
    pub game_start_timestamp: i64,
    pub wager_amount: u64,
    pub seed: Pubkey,
    pub bump: u8,
    pub vault_bump: u8,
}

impl Game {
    pub const LEN: usize = DISCRIMINATOR_LENGTH
        + PUBLIC_KEY_LENGTH
        + PUBLIC_KEY_LENGTH
        + PUBLIC_KEY_LENGTH
        + PUBLIC_KEY_LENGTH
        + (1 + PUBLIC_KEY_LENGTH)
        + MAX_FEN_LENGTH
        + ENUM_LENGTH
        + U64_LENGTH
        + U64_LENGTH
        + U64_LENGTH
        + PUBLIC_KEY_LENGTH
        + BUMP_LENGTH
        + BUMP_LENGTH;
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum GameStatus {
    WaitingForOpponent,
    Active,
    WhiteWon,
    BlackWon,
    Draw,
}
