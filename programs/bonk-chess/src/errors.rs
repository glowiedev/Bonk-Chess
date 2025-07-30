use anchor_lang::prelude::*;

#[error_code]
pub enum GameError {
    #[msg("The provided move is invalid or illegal.")]
    InvalidMove,
    #[msg("The game is not active.")]
    GameNotActive,
    #[msg("This game is currently active.")]
    GameIsActive,
    #[msg("This game is not waiting for an opponent.")]
    GameNotWaiting,
    #[msg("It is not your turn to move.")]
    NotYourTurn,
    #[msg("A player cannot join their own game.")]
    PlayerCannotJoinOwnGame,
    #[msg("The FEN string stored on-chain is invalid.")]
    InvalidFen,
    #[msg("You are not a part of this game.")]
    NotYourGame,
    #[msg("You cannot claim victory yet.")]
    CannotClaimVictory,
    #[msg("Game has not ended yet.")]
    GameNotFinishedOrTimedOut,
    #[msg("You are not the winner.")]
    NotTheWinner,
    #[msg("You are not invited to this game.")]
    NotInvited,
    // Wagers
    #[msg("You must provide a larger wager.")]
    WagerTooSmall,
    #[msg("You must provide a smaller wager.")]
    WagerTooLarge,
    #[msg("This game is not taking wagers.")]
    NotAWageredGame,
    #[msg("You must provide a wager to join.")]
    IsAWageredGame,
}

#[error_code]
pub enum PrizeError {
    #[msg("The winners were not submitted in descending order of score.")]
    WinnersNotInOrder,
    #[msg("The signer is not the program's upgrade authority.")]
    InvalidAuthority,
}
