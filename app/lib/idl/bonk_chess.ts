/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/bonk_chess.json`.
 */
export type BonkChess = {
  "address": "bonkFP751RA7FYmw9rhTwT1ory1NqrG8Ku6SXbfsU5L",
  "metadata": {
    "name": "bonkChess",
    "version": "0.2.0",
    "spec": "0.1.0",
    "description": "Chess Engine"
  },
  "instructions": [
    {
      "name": "cancel",
      "discriminator": [
        232,
        219,
        223,
        41,
        219,
        236,
        220,
        190
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "claimant",
          "writable": true,
          "signer": true
        },
        {
          "name": "wagerMint",
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "tokenVault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "game"
              }
            ]
          }
        },
        {
          "name": "claimantTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "capitulate",
      "discriminator": [
        86,
        143,
        75,
        41,
        232,
        46,
        220,
        206
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingWhite",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_white",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingBlack",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_black",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "claim",
      "discriminator": [
        62,
        198,
        214,
        193,
        213,
        159,
        108,
        210
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingWhite",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_white",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingBlack",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_black",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "claimant",
          "writable": true,
          "signer": true
        },
        {
          "name": "wagerMint",
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "tokenVault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "game"
              }
            ]
          }
        },
        {
          "name": "claimantTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "distributePrize",
      "discriminator": [
        153,
        175,
        67,
        111,
        205,
        207,
        106,
        15
      ],
      "accounts": [
        {
          "name": "wagerMint",
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "prizePool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  105,
                  122,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "wagerMint"
              }
            ]
          }
        },
        {
          "name": "winner1",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "winner1_token_account.owner",
                "account": "tokenAccount"
              }
            ]
          }
        },
        {
          "name": "winner1TokenAccount"
        },
        {
          "name": "winner2",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "winner2_token_account.owner",
                "account": "tokenAccount"
              }
            ]
          }
        },
        {
          "name": "winner2TokenAccount"
        },
        {
          "name": "winner3",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "winner3_token_account.owner",
                "account": "tokenAccount"
              }
            ]
          }
        },
        {
          "name": "winner3TokenAccount"
        },
        {
          "name": "authority",
          "signer": true
        },
        {
          "name": "chessProgram"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "gameSeed"
              }
            ]
          }
        },
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "gameSeed",
          "type": "pubkey"
        },
        {
          "name": "opponent",
          "type": {
            "option": "pubkey"
          }
        }
      ]
    },
    {
      "name": "initializePrize",
      "discriminator": [
        228,
        206,
        240,
        74,
        37,
        31,
        244,
        213
      ],
      "accounts": [
        {
          "name": "wagerMint",
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "prizePool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  105,
                  122,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "wagerMint"
              }
            ]
          }
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "chessProgram"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initializeProfile",
      "discriminator": [
        32,
        145,
        77,
        213,
        58,
        39,
        251,
        234
      ],
      "accounts": [
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initializeWager",
      "discriminator": [
        107,
        74,
        43,
        36,
        7,
        67,
        110,
        204
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "gameSeed"
              }
            ]
          }
        },
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        },
        {
          "name": "wagerMint",
          "writable": true,
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "prizePool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  105,
                  122,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "wagerMint"
              }
            ]
          }
        },
        {
          "name": "tokenVault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "game"
              }
            ]
          }
        },
        {
          "name": "playerTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "gameSeed",
          "type": "pubkey"
        },
        {
          "name": "wagerAmount",
          "type": "u64"
        },
        {
          "name": "opponent",
          "type": {
            "option": "pubkey"
          }
        }
      ]
    },
    {
      "name": "join",
      "discriminator": [
        206,
        55,
        2,
        106,
        113,
        220,
        17,
        163
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "joinWager",
      "discriminator": [
        119,
        81,
        120,
        160,
        80,
        8,
        75,
        239
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        },
        {
          "name": "wagerMint",
          "writable": true,
          "address": "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
        },
        {
          "name": "prizePool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  105,
                  122,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "wagerMint"
              }
            ]
          }
        },
        {
          "name": "tokenVault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "game"
              }
            ]
          }
        },
        {
          "name": "playerTokenAccount",
          "writable": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "movePiece",
      "discriminator": [
        136,
        133,
        16,
        117,
        173,
        226,
        233,
        76
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingWhite",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_white",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingBlack",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_black",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "delegate",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "fen",
          "type": "string"
        }
      ]
    },
    {
      "name": "timeout",
      "discriminator": [
        9,
        54,
        46,
        169,
        156,
        189,
        80,
        247
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingWhite",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_white",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "ratingBlack",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "game.player_black",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        }
      ],
      "args": []
    },
    {
      "name": "updateDelegate",
      "discriminator": [
        190,
        202,
        103,
        138,
        167,
        197,
        25,
        9
      ],
      "accounts": [
        {
          "name": "game",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  97,
                  109,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "game.seed",
                "account": "game"
              }
            ]
          }
        },
        {
          "name": "player",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "delegate",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "updateHandle",
      "discriminator": [
        52,
        215,
        13,
        209,
        245,
        154,
        230,
        69
      ],
      "accounts": [
        {
          "name": "rating",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  97,
                  116,
                  105,
                  110,
                  103
                ]
              },
              {
                "kind": "account",
                "path": "player"
              }
            ]
          }
        },
        {
          "name": "player"
        },
        {
          "name": "authority",
          "signer": true
        },
        {
          "name": "chessProgram"
        }
      ],
      "args": [
        {
          "name": "handle",
          "type": "string"
        }
      ]
    },
    {
      "name": "verify",
      "discriminator": [
        133,
        161,
        141,
        48,
        120,
        198,
        88,
        150
      ],
      "accounts": [
        {
          "name": "payer",
          "writable": true,
          "signer": true
        }
      ],
      "args": [
        {
          "name": "timestamp",
          "type": "u64"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "game",
      "discriminator": [
        27,
        90,
        166,
        125,
        74,
        100,
        121,
        18
      ]
    },
    {
      "name": "rating",
      "discriminator": [
        203,
        130,
        231,
        178,
        120,
        130,
        70,
        17
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "invalidMove",
      "msg": "The provided move is invalid or illegal."
    },
    {
      "code": 6001,
      "name": "gameNotActive",
      "msg": "The game is not active."
    },
    {
      "code": 6002,
      "name": "gameIsActive",
      "msg": "This game is currently active."
    },
    {
      "code": 6003,
      "name": "gameNotWaiting",
      "msg": "This game is not waiting for an opponent."
    },
    {
      "code": 6004,
      "name": "notYourTurn",
      "msg": "It is not your turn to move."
    },
    {
      "code": 6005,
      "name": "playerCannotJoinOwnGame",
      "msg": "A player cannot join their own game."
    },
    {
      "code": 6006,
      "name": "invalidFen",
      "msg": "The FEN string stored on-chain is invalid."
    },
    {
      "code": 6007,
      "name": "notYourGame",
      "msg": "You are not a part of this game."
    },
    {
      "code": 6008,
      "name": "cannotClaimVictory",
      "msg": "You cannot claim victory yet."
    },
    {
      "code": 6009,
      "name": "gameNotFinishedOrTimedOut",
      "msg": "Game has not ended yet."
    },
    {
      "code": 6010,
      "name": "notTheWinner",
      "msg": "You are not the winner."
    },
    {
      "code": 6011,
      "name": "notInvited",
      "msg": "You are not invited to this game."
    },
    {
      "code": 6012,
      "name": "wagerTooSmall",
      "msg": "You must provide a larger wager."
    },
    {
      "code": 6013,
      "name": "wagerTooLarge",
      "msg": "You must provide a smaller wager."
    },
    {
      "code": 6014,
      "name": "notAWageredGame",
      "msg": "This game is not taking wagers."
    },
    {
      "code": 6015,
      "name": "isAWageredGame",
      "msg": "You must provide a wager to join."
    }
  ],
  "types": [
    {
      "name": "game",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "playerWhite",
            "type": "pubkey"
          },
          {
            "name": "playerWhiteDelegate",
            "type": "pubkey"
          },
          {
            "name": "playerBlack",
            "type": "pubkey"
          },
          {
            "name": "playerBlackDelegate",
            "type": "pubkey"
          },
          {
            "name": "opponent",
            "type": {
              "option": "pubkey"
            }
          },
          {
            "name": "fen",
            "type": "string"
          },
          {
            "name": "status",
            "type": {
              "defined": {
                "name": "gameStatus"
              }
            }
          },
          {
            "name": "lastMoveTimestamp",
            "type": "i64"
          },
          {
            "name": "gameStartTimestamp",
            "type": "i64"
          },
          {
            "name": "wagerAmount",
            "type": "u64"
          },
          {
            "name": "seed",
            "type": "pubkey"
          },
          {
            "name": "bump",
            "type": "u8"
          },
          {
            "name": "vaultBump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "gameStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "waitingForOpponent"
          },
          {
            "name": "active"
          },
          {
            "name": "whiteWon"
          },
          {
            "name": "blackWon"
          },
          {
            "name": "draw"
          }
        ]
      }
    },
    {
      "name": "rating",
      "serialization": "bytemuck",
      "repr": {
        "kind": "c"
      },
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "player",
            "type": "pubkey"
          },
          {
            "name": "elo",
            "type": "u16"
          },
          {
            "name": "handle",
            "type": {
              "array": [
                "u8",
                15
              ]
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ]
};
