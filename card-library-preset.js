const INITIAL_CARD_DEFINITIONS = {
  "version": 8,
  "plan": "sense",
  "capturedOn": "2026-10-29",
  "cards": [
    {
      "id": "route-card:存在感",
      "name": "存在感",
      "kind": "mental",
      "preEffects": [
        {
          "id": "74248627-0f12-43ea-8bb2-22700c171d3a",
          "type": "good",
          "value": -2,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": -2,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "effects": [
        {
          "id": "d008432a-3b42-4c1b-9631-cdf1d03d857f",
          "type": "concentration",
          "value": 4,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 4,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "74248627-0f12-43ea-8bb2-22700c171d3a",
            "field": "value",
            "mode": "set",
            "value": -1
          },
          {
            "effectId": "d008432a-3b42-4c1b-9631-cdf1d03d857f",
            "field": "value",
            "mode": "set",
            "value": 5
          }
        ],
        "customs": [
          {
            "id": "cost",
            "name": "好調消費0",
            "patches": [
              {
                "effectId": "74248627-0f12-43ea-8bb2-22700c171d3a",
                "field": "value",
                "mode": "set",
                "value": 0
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "d008432a-3b42-4c1b-9631-cdf1d03d857f",
                "field": "value",
                "mode": "add",
                "value": 1
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:シュプ",
      "name": "シュプ",
      "kind": "active",
      "preEffects": [
        {
          "id": "496e8318-1896-4c5b-9e78-a3667c754da7",
          "type": "concentration",
          "value": -3,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": -3,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "effects": [
        {
          "id": "d13efefd-7af0-4ea5-a0e0-e58581ecdfa4",
          "type": "score",
          "value": 6,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 6,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "45acced1-40b4-4a6b-a4fa-0847ac910336",
          "type": "good",
          "value": 2,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 2,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": false,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "496e8318-1896-4c5b-9e78-a3667c754da7",
            "field": "value",
            "mode": "set",
            "value": -2
          },
          {
            "effectId": "45acced1-40b4-4a6b-a4fa-0847ac910336",
            "field": "value",
            "mode": "set",
            "value": 3
          }
        ],
        "customs": [
          {
            "id": "cost",
            "name": "集中消費1",
            "patches": [
              {
                "effectId": "496e8318-1896-4c5b-9e78-a3667c754da7",
                "field": "value",
                "mode": "set",
                "value": -1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "d13efefd-7af0-4ea5-a0e0-e58581ecdfa4",
                "field": "value",
                "mode": "set",
                "value": 12
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:情熱ターン",
      "name": "情熱ターン",
      "kind": "active",
      "preEffects": [],
      "effects": [
        {
          "id": "0b4e453f-b7e6-4760-be7d-5d0bf71d4523",
          "type": "score",
          "value": 11,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 11,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "7f73ac8b-d255-48f7-b182-c1a1d975d7e4",
          "type": "concentration",
          "value": 3,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 3,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "0b4e453f-b7e6-4760-be7d-5d0bf71d4523",
            "field": "value",
            "mode": "set",
            "value": 18
          },
          {
            "effectId": "7f73ac8b-d255-48f7-b182-c1a1d975d7e4",
            "field": "value",
            "mode": "set",
            "value": 4
          }
        ],
        "customs": [
          {
            "id": "conc1",
            "name": "集中5",
            "patches": [
              {
                "effectId": "7f73ac8b-d255-48f7-b182-c1a1d975d7e4",
                "field": "value",
                "mode": "set",
                "value": 5
              }
            ]
          },
          {
            "id": "conc2",
            "name": "集中7（2カスタム）",
            "patches": [
              {
                "effectId": "7f73ac8b-d255-48f7-b182-c1a1d975d7e4",
                "field": "value",
                "mode": "set",
                "value": 7
              }
            ]
          },
          {
            "id": "count",
            "name": "パラメータ2回",
            "patches": [
              {
                "effectId": "0b4e453f-b7e6-4760-be7d-5d0bf71d4523",
                "field": "count",
                "mode": "set",
                "value": 2
              }
            ]
          },
          {
            "id": "mixed",
            "name": "集中5・パラメータ2回",
            "patches": [
              {
                "effectId": "7f73ac8b-d255-48f7-b182-c1a1d975d7e4",
                "field": "value",
                "mode": "set",
                "value": 5
              },
              {
                "effectId": "0b4e453f-b7e6-4760-be7d-5d0bf71d4523",
                "field": "count",
                "mode": "set",
                "value": 2
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:道筋",
      "name": "道筋",
      "kind": "mental",
      "preEffects": [
        {
          "id": "3efca8a5-3059-4b69-ae7c-f6d24a974a64",
          "type": "good",
          "value": -1,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": -1,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "effects": [
        {
          "id": "07cad7ab-174e-4591-a760-dd6de281864c",
          "type": "concentration",
          "value": 7,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 7,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "07cad7ab-174e-4591-a760-dd6de281864c",
            "field": "value",
            "mode": "set",
            "value": 9
          }
        ],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:センブリ",
      "name": "センブリ",
      "kind": "drink",
      "preEffects": [],
      "effects": [
        {
          "id": "0ada111f-922a-4e3d-a671-dcb92f4d7c6c",
          "type": "paramBoost",
          "value": 10,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 10,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": false,
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:スポットライト",
      "name": "スポットライト",
      "kind": "mental",
      "preEffects": [],
      "effects": [
        {
          "id": "484b2fac-c993-44ee-be95-e07373e71f8d",
          "type": "good",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "0d44ea0e-d66f-4b68-9f2d-0cda6c9780c0",
          "type": "score",
          "value": 6,
          "count": 0,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 6,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
            "field": "value",
            "mode": "set",
            "value": 6
          }
        ],
        "customs": [
          {
            "id": "good1",
            "name": "好調7（1カスタム）",
            "patches": [
              {
                "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
                "field": "value",
                "mode": "set",
                "value": 7
              }
            ]
          },
          {
            "id": "good2",
            "name": "好調9（2カスタム）",
            "patches": [
              {
                "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
                "field": "value",
                "mode": "set",
                "value": 9
              }
            ]
          },
          {
            "id": "score",
            "name": "パラメータ6",
            "patches": [
              {
                "effectId": "0d44ea0e-d66f-4b68-9f2d-0cda6c9780c0",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          },
          {
            "id": "mixed",
            "name": "好調7・パラメータ6",
            "patches": [
              {
                "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
                "field": "value",
                "mode": "set",
                "value": 7
              },
              {
                "effectId": "0d44ea0e-d66f-4b68-9f2d-0cda6c9780c0",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "configured": true,
            "patches": [
              {
                "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
                "field": "value",
                "mode": "add",
                "value": 1
              }
            ]
          },
          {
            "id": "triple",
            "name": "+++",
            "configured": true,
            "patches": [
              {
                "effectId": "484b2fac-c993-44ee-be95-e07373e71f8d",
                "field": "value",
                "mode": "add",
                "value": 2
              }
            ]
          }
        ]
      },
      "note": "最終ターンの計算対象は好調と追加パラメータです。元気・体力・カードを引く効果は計算対象外です。"
    },
    {
      "id": "route-card:精神統一",
      "name": "精神統一",
      "kind": "mental",
      "preEffects": [],
      "effects": [
        {
          "id": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
          "type": "concentration",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "4915da1e-57b1-4311-a7e1-8ae0eaaac7b8",
          "type": "concScoreBoost",
          "value": 20,
          "count": 1,
          "concRate": 1,
          "duration": 3,
          "goodThreshold": 15,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 20,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "e9169843-1739-40dd-843d-faca067aff31",
          "type": "score",
          "value": 6,
          "count": 0,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 6,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
            "field": "value",
            "mode": "set",
            "value": 6
          }
        ],
        "customs": [
          {
            "id": "conc1",
            "name": "集中7（1カスタム）",
            "patches": [
              {
                "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
                "field": "value",
                "mode": "set",
                "value": 7
              }
            ]
          },
          {
            "id": "conc2",
            "name": "集中9（2カスタム）",
            "patches": [
              {
                "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
                "field": "value",
                "mode": "set",
                "value": 9
              }
            ]
          },
          {
            "id": "score",
            "name": "パラメータ6",
            "patches": [
              {
                "effectId": "e9169843-1739-40dd-843d-faca067aff31",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          },
          {
            "id": "mixed",
            "name": "集中7・パラメータ6",
            "patches": [
              {
                "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
                "field": "value",
                "mode": "set",
                "value": 7
              },
              {
                "effectId": "e9169843-1739-40dd-843d-faca067aff31",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
                "field": "value",
                "mode": "add",
                "value": 1
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [
              {
                "effectId": "9e0efd42-f665-4bce-9ccb-3b6d3509d2f9",
                "field": "value",
                "mode": "add",
                "value": 2
              }
            ],
            "configured": true
          }
        ]
      },
      "note": "好調15以下で集中強化20%（3ターン）。元気・体力・ドローは計算対象外です。"
    },
    {
      "id": "route-card:始まりの合図",
      "name": "始まりの合図",
      "kind": "mental",
      "preEffects": [],
      "effects": [
        {
          "id": "fd6f5b88-9459-478a-987b-b6bca193e91a",
          "type": "good",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "3e1c5d6e-2fad-47d5-8898-b83290d29ead",
          "type": "score",
          "value": 6,
          "count": 0,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 6,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "fd6f5b88-9459-478a-987b-b6bca193e91a",
            "field": "value",
            "mode": "set",
            "value": 7
          }
        ],
        "customs": [
          {
            "id": "good1",
            "name": "好調8",
            "patches": [
              {
                "effectId": "fd6f5b88-9459-478a-987b-b6bca193e91a",
                "field": "value",
                "mode": "set",
                "value": 8
              }
            ]
          },
          {
            "id": "good2",
            "name": "好調10（2カスタム）",
            "patches": [
              {
                "effectId": "fd6f5b88-9459-478a-987b-b6bca193e91a",
                "field": "value",
                "mode": "set",
                "value": 10
              }
            ]
          },
          {
            "id": "score",
            "name": "パラメータ6",
            "patches": [
              {
                "effectId": "3e1c5d6e-2fad-47d5-8898-b83290d29ead",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          },
          {
            "id": "mixed",
            "name": "好調8・パラメータ6",
            "patches": [
              {
                "effectId": "fd6f5b88-9459-478a-987b-b6bca193e91a",
                "field": "value",
                "mode": "set",
                "value": 8
              },
              {
                "effectId": "3e1c5d6e-2fad-47d5-8898-b83290d29ead",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:スリリング",
      "name": "スリリング",
      "kind": "mental",
      "preEffects": [],
      "effects": [
        {
          "id": "aca75709-338c-4ac2-9b7d-c377646535f4",
          "type": "good",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "0fd97d03-bce9-411e-a618-226205a8f580",
          "type": "score",
          "value": 6,
          "count": 0,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 6,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "aca75709-338c-4ac2-9b7d-c377646535f4",
            "field": "value",
            "mode": "set",
            "value": 7
          }
        ],
        "customs": [
          {
            "id": "good",
            "name": "好調9",
            "patches": [
              {
                "effectId": "aca75709-338c-4ac2-9b7d-c377646535f4",
                "field": "value",
                "mode": "set",
                "value": 9
              }
            ]
          },
          {
            "id": "score",
            "name": "パラメータ6",
            "patches": [
              {
                "effectId": "0fd97d03-bce9-411e-a618-226205a8f580",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-card:アドリブ",
      "name": "アドリブ",
      "kind": "active",
      "preEffects": [],
      "effects": [
        {
          "id": "1a8ac174-80df-4bb0-8119-e60084347a56",
          "type": "score",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
          "type": "good",
          "value": 3,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 3,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        },
        {
          "id": "60d24c86-9c87-4058-beb3-4e6a3ce4b0cd",
          "type": "concentration",
          "value": 2,
          "count": 0,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 2,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": true,
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
            "field": "value",
            "mode": "set",
            "value": 9
          },
          {
            "effectId": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
            "field": "value",
            "mode": "set",
            "value": 4
          }
        ],
        "customs": [
          {
            "id": "score1",
            "name": "パラメータ15",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 15
              }
            ]
          },
          {
            "id": "score2",
            "name": "パラメータ31（2カスタム）",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 31
              }
            ]
          },
          {
            "id": "good1",
            "name": "好調5",
            "patches": [
              {
                "effectId": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
                "field": "value",
                "mode": "set",
                "value": 5
              }
            ]
          },
          {
            "id": "good2",
            "name": "好調7（2カスタム）",
            "patches": [
              {
                "effectId": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
                "field": "value",
                "mode": "set",
                "value": 7
              }
            ]
          },
          {
            "id": "conc",
            "name": "集中2",
            "patches": [
              {
                "effectId": "60d24c86-9c87-4058-beb3-4e6a3ce4b0cd",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          },
          {
            "id": "score-good",
            "name": "パラメータ15・好調5",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 15
              },
              {
                "effectId": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
                "field": "value",
                "mode": "set",
                "value": 5
              }
            ]
          },
          {
            "id": "score-conc",
            "name": "パラメータ15・集中2",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 15
              },
              {
                "effectId": "60d24c86-9c87-4058-beb3-4e6a3ce4b0cd",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          },
          {
            "id": "good-conc",
            "name": "好調5・集中2",
            "patches": [
              {
                "effectId": "908535c2-dd0a-42d2-8efd-7d8c453ba99a",
                "field": "value",
                "mode": "set",
                "value": 5
              },
              {
                "effectId": "60d24c86-9c87-4058-beb3-4e6a3ce4b0cd",
                "field": "count",
                "mode": "set",
                "value": 1
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 11
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [
              {
                "effectId": "1a8ac174-80df-4bb0-8119-e60084347a56",
                "field": "value",
                "mode": "set",
                "value": 12
              }
            ],
            "configured": true
          }
        ]
      }
    },
    {
      "reservedEffects": [
        {
          "id": "400b9474-70e5-40f0-9170-e804415c7b53",
          "type": "score",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 5,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1,
          "delay": 1,
          "repeat": 3,
          "interval": 1,
          "upgradeDelay": 1,
          "upgradeRepeat": 4,
          "upgradeInterval": 1
        }
      ],
      "id": "d3e1e7b9-88ac-4462-bc6f-fc41697e09ce",
      "name": "破竹の勢い",
      "kind": "active",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "3b53f701-6482-4560-b8e0-91be2239d3c8",
          "type": "concentration",
          "value": 5,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 7,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "variants": {
        "plus": [
          {
            "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
            "field": "value",
            "mode": "set",
            "value": 7
          },
          {
            "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
            "field": "count",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
            "field": "concRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
            "field": "goodRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "value",
            "mode": "set",
            "value": 5
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "count",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "concRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "goodRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "delay",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "repeat",
            "mode": "set",
            "value": 4
          },
          {
            "effectId": "400b9474-70e5-40f0-9170-e804415c7b53",
            "field": "interval",
            "mode": "set",
            "value": 1
          }
        ],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
                "field": "value",
                "mode": "set",
                "value": 8
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [
              {
                "effectId": "3b53f701-6482-4560-b8e0-91be2239d3c8",
                "field": "value",
                "mode": "set",
                "value": 9
              }
            ],
            "configured": true
          }
        ]
      }
    },
    {
      "reservedEffects": [
        {
          "id": "95ed6a4c-89e2-4378-ab43-6571c7275004",
          "type": "score",
          "value": 38,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 47,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1,
          "delay": 1,
          "repeat": 1,
          "interval": 1,
          "upgradeDelay": 1,
          "upgradeRepeat": 1,
          "upgradeInterval": 1
        },
        {
          "id": "5d4a3dd6-dedc-470a-934d-1b0144088199",
          "type": "score",
          "value": 21,
          "count": 1,
          "concRate": 1,
          "goodRate": 2,
          "upgradeEnabled": false,
          "upgradeValue": 0,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1,
          "delay": 2,
          "repeat": 1,
          "interval": 1,
          "upgradeDelay": 1,
          "upgradeRepeat": 1,
          "upgradeInterval": 1
        }
      ],
      "id": "14e4d93f-dba7-4774-8292-bd1debefc8d9",
      "name": "魅惑のパフォーマンス",
      "kind": "active",
      "ljReaction": false,
      "preEffects": [],
      "effects": [],
      "variants": {
        "plus": [
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "value",
            "mode": "set",
            "value": 47
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "count",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "concRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "goodRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "delay",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "repeat",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "95ed6a4c-89e2-4378-ab43-6571c7275004",
            "field": "interval",
            "mode": "set",
            "value": 1
          }
        ],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "reservedEffects": [
        {
          "id": "8b4b425c-665a-4f0b-9902-42bc093073b7",
          "type": "score",
          "value": 32,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 40,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1,
          "delay": 1,
          "repeat": 1,
          "interval": 1,
          "upgradeDelay": 1,
          "upgradeRepeat": 1,
          "upgradeInterval": 1
        }
      ],
      "id": "796a12e9-b1a9-4c03-9705-0fc550ca8e09",
      "name": "成就",
      "kind": "active",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "4a77a4bc-ccb4-46b1-92f8-8b400dfb60e4",
          "type": "good",
          "value": 4,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 7,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "variants": {
        "plus": [
          {
            "effectId": "4a77a4bc-ccb4-46b1-92f8-8b400dfb60e4",
            "field": "value",
            "mode": "set",
            "value": 7
          },
          {
            "effectId": "4a77a4bc-ccb4-46b1-92f8-8b400dfb60e4",
            "field": "count",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "4a77a4bc-ccb4-46b1-92f8-8b400dfb60e4",
            "field": "concRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "4a77a4bc-ccb4-46b1-92f8-8b400dfb60e4",
            "field": "goodRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "value",
            "mode": "set",
            "value": 40
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "count",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "concRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "goodRate",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "delay",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "repeat",
            "mode": "set",
            "value": 1
          },
          {
            "effectId": "8b4b425c-665a-4f0b-9902-42bc093073b7",
            "field": "interval",
            "mode": "set",
            "value": 1
          }
        ],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "208c1fb2-730f-40fb-b549-e53ac8131133",
      "name": "仕切り（アイドル宣言）",
      "kind": "mental",
      "ljReaction": false,
      "preEffects": [],
      "effects": [],
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "e4b5fe9b-66b9-465e-a7fb-16b480a463b5",
      "name": "立ち位置",
      "kind": "active",
      "ljReaction": false,
      "preEffects": [
        {
          "id": "1811cff0-6fa2-495f-bcc0-190af7e8d37e",
          "type": "concentration",
          "value": -3,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": -3,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "effects": [
        {
          "id": "3e21c4bf-9448-4df3-ac75-01ff7713dbeb",
          "type": "score",
          "value": 30,
          "count": 1,
          "concRate": 1,
          "goodRate": 2,
          "upgradeEnabled": false,
          "upgradeValue": 40,
          "upgradeCount": 2,
          "upgradeConcRate": 2,
          "upgradeGoodRate": 1
        }
      ],
      "reservedEffects": [],
      "variants": {
        "plus": [
          {
            "effectId": "3e21c4bf-9448-4df3-ac75-01ff7713dbeb",
            "field": "value",
            "mode": "set",
            "value": 40
          }
        ],
        "customs": [
          {
            "id": "95f519fc-2308-4ca0-bb64-9d7e7ebd4fa9",
            "name": "回数2",
            "patches": [
              {
                "effectId": "3e21c4bf-9448-4df3-ac75-01ff7713dbeb",
                "field": "count",
                "mode": "set",
                "value": 2
              }
            ]
          }
        ],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "d94b078e-bef5-4957-877b-9f9406a20c14",
      "name": "話題沸騰",
      "kind": "active",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "6d13a2c1-027b-47fa-8e65-05dcb58ac12a",
          "type": "score",
          "value": 50,
          "count": 1,
          "concRate": 1,
          "goodRate": 2.5,
          "upgradeEnabled": false,
          "upgradeValue": 60,
          "upgradeCount": 1,
          "upgradeConcRate": 2.5,
          "upgradeGoodRate": 1
        },
        {
          "id": "6268d58d-2389-43fc-a4d2-0582c5c0ec46",
          "type": "paramBoost",
          "value": 30,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 30,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [
              {
                "effectId": "6d13a2c1-027b-47fa-8e65-05dcb58ac12a",
                "field": "value",
                "mode": "set",
                "value": 53
              },
              {
                "effectId": "6d13a2c1-027b-47fa-8e65-05dcb58ac12a",
                "field": "goodRate",
                "mode": "set",
                "value": 3
              }
            ],
            "configured": true
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "bd98d906-2847-4551-a18e-5ca282497531",
      "name": "パラメ倍率-10％",
      "kind": "drink",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "aa4fee6a-41fb-4a92-a5d9-a5a2c7d39fb1",
          "type": "paramBoost",
          "value": -10,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": -10,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "abcb9934-6468-4ba9-ba83-cf8f3c66ce82",
      "name": "ブエキ",
      "kind": "drink",
      "preEffects": [],
      "effects": [
        {
          "id": "331b4c22-379e-4c3d-9da8-6db1742f0b3c",
          "type": "paramBoost",
          "value": 30,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 10,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "ljReaction": false,
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "83f7bc2a-4e00-4d48-be76-6234d05e8428",
      "name": "ビタミンドリンク",
      "kind": "drink",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "72a4879c-2335-48e1-8d30-5d39eba9aab6",
          "type": "good",
          "value": 3,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 0,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "500ab263-0363-4155-8500-1d448dceaa0b",
      "name": "好調+7",
      "kind": "drink",
      "ljReaction": false,
      "preEffects": [],
      "effects": [
        {
          "id": "ea306970-bfc9-41cd-ba53-0c7dfda985a6",
          "type": "good",
          "value": 7,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 0,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ],
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": [
          {
            "id": "double",
            "name": "++",
            "patches": [],
            "configured": false
          },
          {
            "id": "triple",
            "name": "+++",
            "patches": [],
            "configured": false
          }
        ]
      }
    },
    {
      "id": "route-drink:macchiato",
      "name": "厳選初星マキアート",
      "kind": "drink",
      "preEffects": [],
      "effects": [],
      "ljReaction": false,
      "reservedEffects": [],
      "variants": {
        "plus": [],
        "customs": [],
        "enhancements": []
      },
      "endTurnEffects": [
        {
          "id": "601cbb78-189a-43ed-b3f2-d25303fbc5fb",
          "type": "concentration",
          "value": 1,
          "count": 1,
          "concRate": 1,
          "goodRate": 1,
          "upgradeEnabled": false,
          "upgradeValue": 1,
          "upgradeCount": 1,
          "upgradeConcRate": 1,
          "upgradeGoodRate": 1
        }
      ]
    }
  ]
};

// Additional repeatable mental cards.
INITIAL_CARD_DEFINITIONS.cards.push(...[
  {
    "id": "route-card:楽観的",
    "name": "楽観的",
    "kind": "mental",
    "ljReaction": true,
    "preEffects": [],
    "effects": [
      {
        "id": "route-card:楽観的:good",
        "type": "good",
        "value": 3,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      },
      {
        "id": "route-card:楽観的:conc",
        "type": "concentration",
        "value": 1,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      }
    ],
    "reservedEffects": [],
    "variants": {
      "plus": [
        {
          "effectId": "route-card:楽観的:good",
          "field": "value",
          "mode": "set",
          "value": 4
        }
      ],
      "customs": [
        {
          "id": "conc0-good1",
          "name": "好調5",
          "patches": [
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc0-good2",
          "name": "好調6",
          "patches": [
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 6
            }
          ]
        },
        {
          "id": "conc0-good3",
          "name": "好調8",
          "patches": [
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 8
            }
          ]
        },
        {
          "id": "conc1-good0",
          "name": "集中2",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 2
            }
          ]
        },
        {
          "id": "conc1-good1",
          "name": "集中2・好調5",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 2
            },
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc1-good2",
          "name": "集中2・好調6",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 2
            },
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 6
            }
          ]
        },
        {
          "id": "conc2-good0",
          "name": "集中3",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 3
            }
          ]
        },
        {
          "id": "conc2-good1",
          "name": "集中3・好調5",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 3
            },
            {
              "effectId": "route-card:楽観的:good",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc3-good0",
          "name": "集中5",
          "patches": [
            {
              "effectId": "route-card:楽観的:conc",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        }
      ],
      "enhancements": []
    }
  },
  {
    "id": "route-card:深呼吸",
    "name": "深呼吸",
    "kind": "mental",
    "ljReaction": true,
    "preEffects": [],
    "effects": [
      {
        "id": "route-card:深呼吸:conc",
        "type": "concentration",
        "value": 2,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      },
      {
        "id": "route-card:深呼吸:good",
        "type": "good",
        "value": 3,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      }
    ],
    "reservedEffects": [],
    "variants": {
      "plus": [
        {
          "effectId": "route-card:深呼吸:conc",
          "field": "value",
          "mode": "set",
          "value": 3
        }
      ],
      "customs": [
        {
          "id": "conc0-good1",
          "name": "好調4",
          "patches": [
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 4
            }
          ]
        },
        {
          "id": "conc0-good2",
          "name": "好調5",
          "patches": [
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc0-good3",
          "name": "好調7",
          "patches": [
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 7
            }
          ]
        },
        {
          "id": "conc1-good0",
          "name": "集中4",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 4
            }
          ]
        },
        {
          "id": "conc1-good1",
          "name": "集中4・好調4",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 4
            },
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 4
            }
          ]
        },
        {
          "id": "conc1-good2",
          "name": "集中4・好調5",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 4
            },
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc2-good0",
          "name": "集中5",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 5
            }
          ]
        },
        {
          "id": "conc2-good1",
          "name": "集中5・好調4",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 5
            },
            {
              "effectId": "route-card:深呼吸:good",
              "field": "value",
              "mode": "set",
              "value": 4
            }
          ]
        },
        {
          "id": "conc3-good0",
          "name": "集中7",
          "patches": [
            {
              "effectId": "route-card:深呼吸:conc",
              "field": "value",
              "mode": "set",
              "value": 7
            }
          ]
        }
      ],
      "enhancements": []
    }
  }
]);

const INITIAL_TOOL_DEFAULTS = {
  "scenario": {
    "previousScore": 340565,
    "showFinalScore": true,
    "remainingTurns": 3,
    "concentration": 87,
    "good": 4,
    "paramBoost": 50,
    "concGainBoost": 0,
    "goodGainBoost": 0,
    "concGainBoostTurns": 1,
    "concGainBoostFresh": false,
    "goodGainBoostTurns": 1,
    "goodGainBoostFresh": false,
    "concScoreBoost": 20,
    "concScoreBoostTurns": 2,
    "superGood": true,
    "multipliers": {
      "vo": 3834,
      "da": 4068,
      "vi": 2786
    },
    "memo": "",
    "negai": {
      "enabled": false,
      "concentration": 1
    },
    "entertainment": {
      "enabled": true,
      "enhanced": true,
      "score": 4,
      "concRate": 1,
      "national": false
    },
    "natsuya": {
      "enabled": true,
      "remaining": 2,
      "interval": 5,
      "score": 4
    },
    "lj": {
      "enabled": true,
      "score": 14,
      "concRate": 1.5,
      "national": false
    },
    "ljPitem": {
      "enabled": true,
      "activeRemaining": 1,
      "uses": 1,
      "concGainBoost": 25
    },
    "tenshin": {
      "enabled": true
    },
    "kyakkou": {
      "enabled": true,
      "upgradeLevel": 1,
      "enhanced": true,
      "national": true,
      "count": 1
    },
    "carryInCards": [],
    "concScoreBoostRows": [
      {
        "percent": 20,
        "turns": 2,
        "fresh": false
      },
      {
        "percent": 0,
        "turns": 3,
        "fresh": true
      },
      {
        "percent": 0,
        "turns": 4,
        "fresh": false
      }
    ]
  },
  "routes": [
    {
      "id": "8bf3d4d7-0760-4568-b3c1-89af56081fd9",
      "name": "ルート1",
      "memo": "",
      "turns": [
        {
          "attribute": "da",
          "cardIds": [
            "route-card:アドリブ",
            "route-card:スリリング",
            "route-card:シュプ",
            "route-card:存在感",
            "route-card:アドリブ"
          ],
          "upgraded": [
            false,
            false,
            false,
            false,
            false
          ],
          "configs": [
            {
              "base": "plus",
              "custom": "good2",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "",
              "enhancement": "double"
            },
            {
              "base": "plus",
              "custom": "cost",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "good2",
              "enhancement": "double"
            }
          ]
        },
        {
          "attribute": "vi",
          "cardIds": [
            "route-card:存在感",
            "route-card:シュプ",
            "route-card:アドリブ"
          ],
          "upgraded": [
            false,
            false,
            false
          ],
          "configs": [
            {
              "base": "plus",
              "custom": "cost",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "good2",
              "enhancement": ""
            }
          ]
        },
        {
          "attribute": "vo",
          "cardIds": [
            "route-card:シュプ",
            "route-card:存在感",
            "route-card:アドリブ"
          ],
          "upgraded": [
            false,
            false,
            false
          ],
          "configs": [
            {
              "base": "plus",
              "custom": "",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "cost",
              "enhancement": ""
            },
            {
              "base": "plus",
              "custom": "good2",
              "enhancement": ""
            }
          ]
        }
      ]
    }
  ],
  "externalOrder": [
    "negai",
    "entertainment"
  ],
  "routeDefaults": {
    "route-card:アドリブ": {
      "base": "plus",
      "custom": "good2"
    },
    "route-card:スリリング": {
      "base": "plus",
      "custom": ""
    },
    "route-card:シュプ": {
      "base": "plus",
      "custom": ""
    },
    "route-card:存在感": {
      "base": "plus",
      "custom": "cost"
    },
    "route-card:スポットライト": {
      "base": "plus",
      "custom": "good2"
    }
  },
  "scenePresets": [
    {
      "id": "8faeded3-5c33-4746-a24f-b922fade607e",
      "name": "実験２",
      "scenario": {
        "previousScore": 340565,
        "showFinalScore": true,
        "remainingTurns": 3,
        "concentration": 87,
        "good": 4,
        "paramBoost": 50,
        "concGainBoost": 0,
        "goodGainBoost": 0,
        "concGainBoostTurns": 1,
        "concGainBoostFresh": false,
        "goodGainBoostTurns": 1,
        "goodGainBoostFresh": false,
        "concScoreBoost": 20,
        "concScoreBoostTurns": 2,
        "superGood": true,
        "multipliers": {
          "vo": 3834,
          "da": 4068,
          "vi": 2786
        },
        "memo": "",
        "negai": {
          "enabled": false,
          "concentration": 1
        },
        "entertainment": {
          "enabled": true,
          "enhanced": true,
          "score": 4,
          "concRate": 1,
          "national": false
        },
        "natsuya": {
          "enabled": true,
          "remaining": 2,
          "interval": 5,
          "score": 4
        },
        "lj": {
          "enabled": true,
          "score": 14,
          "concRate": 1.5,
          "national": false
        },
        "ljPitem": {
          "enabled": true,
          "activeRemaining": 1,
          "uses": 1,
          "concGainBoost": 25
        },
        "tenshin": {
          "enabled": true
        },
        "kyakkou": {
          "enabled": true,
          "upgradeLevel": 1,
          "enhanced": true,
          "national": true,
          "count": 1
        },
        "carryInCards": [],
        "concScoreBoostRows": [
          {
            "percent": 20,
            "turns": 2,
            "fresh": false
          },
          {
            "percent": 0,
            "turns": 3,
            "fresh": true
          },
          {
            "percent": 0,
            "turns": 4,
            "fresh": false
          }
        ]
      },
      "externalOrder": [
        "negai",
        "entertainment"
      ]
    }
  ],
  "ui": {
    "selectedCardId": "d3e1e7b9-88ac-4462-bc6f-fc41697e09ce",
    "selectedRouteId": "8bf3d4d7-0760-4568-b3c1-89af56081fd9",
    "selectedResultRouteId": "8bf3d4d7-0760-4568-b3c1-89af56081fd9",
    "selectedScenePresetId": "8faeded3-5c33-4746-a24f-b922fade607e",
    "activeStep": 0,
    "logDetail": false
  }
};

// Additional analytical card definitions.
const GAMU_ROUTE_CARDS = [
  {
    "id": "route-card:かましちゃえ♪",
    "name": "かましちゃえ♪",
    "kind": "active",
    "ljReaction": true,
    "oneTime": false,
    "preEffects": [],
    "effects": [
      {
        "id": "route-card:かましちゃえ♪:good",
        "type": "good",
        "value": 2,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      },
      {
        "id": "route-card:かましちゃえ♪:superGood",
        "type": "superGood",
        "value": 1,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      },
      {
        "id": "route-card:かましちゃえ♪:goodScore",
        "type": "goodScore",
        "value": 350,
        "count": 1,
        "concRate": 1,
        "goodRate": 1,
        "superGoodMinBefore": 5
      }
    ],
    "reservedEffects": [],
    "endTurnEffects": [],
    "variants": {
      "plus": [
        {
          "effectId": "route-card:かましちゃえ♪:good",
          "field": "value",
          "mode": "set",
          "value": 3
        },
        {
          "effectId": "route-card:かましちゃえ♪:superGood",
          "field": "value",
          "mode": "set",
          "value": 2
        }
      ],
      "customs": [],
      "enhancements": []
    }
  },
  {
    "id": "route-card:エキサイト",
    "name": "エキサイト",
    "kind": "active",
    "ljReaction": true,
    "oneTime": true,
    "preEffects": [],
    "effects": [
      {
        "id": "route-card:エキサイト:score",
        "type": "score",
        "value": 6,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      },
      {
        "id": "route-card:エキサイト:superGood",
        "type": "superGood",
        "value": 3,
        "count": 1,
        "concRate": 1,
        "goodRate": 1
      }
    ],
    "reservedEffects": [],
    "endTurnEffects": [],
    "variants": {
      "plus": [
        {
          "effectId": "route-card:エキサイト:score",
          "field": "value",
          "mode": "set",
          "value": 10
        },
        {
          "effectId": "route-card:エキサイト:superGood",
          "field": "value",
          "mode": "set",
          "value": 4
        }
      ],
      "customs": [],
      "enhancements": []
    }
  }
];
for (const card of GAMU_ROUTE_CARDS) if (!INITIAL_CARD_DEFINITIONS.cards.some(c => c.id === card.id)) INITIAL_CARD_DEFINITIONS.cards.push(card);

// One-time correction of the six approved built-in settings; other edits stay intact.
function applyApprovedCardDefaults(data, includeDefaults = true) {
  if (Number(data.cardDefaultsRevision ?? 0) >= 1) return data;
  const update = card => {
    const template = INITIAL_CARD_DEFINITIONS.cards.find(item => item.id === card.id);
    if (!template || !card.variants) return;
    const replaceValue = (patches, effect, value, mode) => {
      const remaining = (patches ?? []).filter(p => p.effectId !== effect.id || p.field !== 'value');
      return [...remaining, { effectId: effect.id, field: 'value', mode, value }];
    };
    if (template.name === '立ち位置') {
      const effect = card.effects.find(e => e.type === 'score');
      if (effect) card.variants.plus = replaceValue(card.variants.plus, effect, 40, 'set');
    }
    if (template.name === '精神統一' || template.name === 'アドリブ') {
      const effect = card.effects.find(e => e.type === (template.name === '精神統一' ? 'concentration' : 'score'));
      if (!effect) return;
      card.variants.enhancements ??= [];
      const levels = template.name === '精神統一' ? [['double', '++', 1], ['triple', '+++', 2]] : [['triple', '+++', 12]];
      for (const [id, name, value] of levels) {
        let variant = card.variants.enhancements.find(item => item.id === id);
        if (!variant) { variant = { id, name, patches: [] }; card.variants.enhancements.push(variant); }
        variant.patches = replaceValue(variant.patches, effect, value, template.name === '精神統一' ? 'add' : 'set');
        variant.configured = true;
      }
    }
  };
  for (const key of ['cards', 'cardLibrary', 'setCards']) for (const card of data[key] ?? []) update(card);
  if (includeDefaults) {
    data.routeDefaults ??= {};
    for (const name of ['アドリブ', '存在感', 'スポットライト']) {
      const card = INITIAL_CARD_DEFINITIONS.cards.find(item => item.name === name);
      data.routeDefaults[card.id] = structuredClone(INITIAL_TOOL_DEFAULTS.routeDefaults[card.id]);
    }
  }
  data.cardDefaultsRevision = 1;
  return data;
}

INITIAL_CARD_DEFINITIONS.cards.push({"id":"search-character:misuzu","name":"波間に揺れる光","kind":"active","preEffects":[{"id":"misuzu-cost","type":"concentration","value":-2,"count":1}],"effects":[{"id":"misuzu-score","type":"score","value":3,"count":1,"concRate":2,"goodRate":1},{"id":"misuzu-add","type":"concGainAdd","value":1,"duration":4,"count":1}],"reservedEffects":[],"endTurnEffects":[],"variants":{"plus":[{"effectId":"misuzu-cost","field":"value","mode":"set","value":-1},{"effectId":"misuzu-score","field":"value","mode":"set","value":7}],"customs":[],"enhancements":[]}});
const SCORE_CARD_DEFAULTS_REVISION = 2;

function applyScoreCardDefaults(data, revision = data.cardDefaultsRevision) {
  if (Number(revision ?? 0) >= SCORE_CARD_DEFAULTS_REVISION) return data;
  const updates = {
    '存在感': [null, { concentration: 7 }],
    'シュプ': [null, { score: 16 }],
    '情熱ターン': [{ score: 19 }, { score: 19 }],
    '道筋': [{ concentration: 10 }, { concentration: 11 }],
    '破竹の勢い': [{ concentration: 9, score: 7 }, { concentration: 10, score: 7 }],
    '魅惑のパフォーマンス': [{ score: 56 }, { score: 65 }],
    '成就': [{ score: 44 }, { score: 46 }],
    '立ち位置': [{ score: 45 }, { score: 48 }],
    '話題沸騰': [null, { score: 60, goodRate: 3.5 }],
  };
  const matches = (actual, expected) => actual.length === expected.length &&
    actual.every((patch, index) => ['effectId', 'field', 'mode', 'value']
      .every(key => patch[key] === expected[index][key]));
  for (const key of ['cards', 'cardLibrary', 'setCards']) {
    for (const card of new Set(data[key] ?? [])) {
      const template = INITIAL_CARD_DEFINITIONS.cards.find(item => item.id === card.id);
      if (!template || !Object.hasOwn(updates, template.name) || !card.variants) continue;
      const effects = [...(card.effects ?? []), ...(card.reservedEffects ?? [])];
      const defaults = [...template.effects, ...template.reservedEffects];
      const effectFor = type => {
        const original = defaults.find(effect => effect.type === type);
        return effects.find(effect => effect.id === original?.id && effect.type === type);
      };
      const patch = (effectId, field, value) => ({ effectId, field, mode: 'set', value });
      if (template.name === '話題沸騰') {
        const score = effectFor('score');
        if (score?.value === 50 && score.goodRate === 2.5 && !card.variants.plus.length) {
          score.value = 37;
          score.goodRate = 2;
          card.variants.plus = [patch(score.id, 'value', 50), patch(score.id, 'goodRate', 2.5)];
        }
        const boost = effectFor('paramBoost');
        if (boost?.value === 30 && boost.duration == null) boost.duration = 1;
        card.preEffects ??= [];
        if (!card.preEffects.some(effect => effect.type === 'superGood')) {
          const cost = { id: template.id + ':superGoodCost', type: 'superGood', value: -1, count: 1 };
          card.preEffects.push(cost);
          card.variants.customs ??= [];
          if (!card.variants.customs.some(custom => custom.id === 'superGoodCost')) {
            card.variants.customs.push({ id: 'superGoodCost', name: '絶好調消費0', patches: [patch(cost.id, 'value', 0)] });
          }
        }
      }
      if (template.name === '魅惑のパフォーマンス' && !effects.some(effect => effect.type === 'superGood')) {
        const grant = { id: template.id + ':superGood', type: 'superGood', value: 3, count: 1 };
        card.effects.unshift(grant);
        card.variants.plus.push(patch(grant.id, 'value', 4));
      }
      updates[template.name].forEach((values, index) => {
        if (!values) return;
        const oldVariant = template.variants.enhancements[index];
        const variant = card.variants.enhancements.find(item => item.id === oldVariant.id);
        if (!variant || variant.configured !== oldVariant.configured || !matches(variant.patches, oldVariant.patches)) return;
        const patches = Object.entries(values).map(([type, value]) => {
          const effect = effectFor(type === 'goodRate' ? 'score' : type);
          return effect && patch(effect.id, type === 'goodRate' ? 'goodRate' : 'value', value);
        });
        if (patches.every(Boolean)) Object.assign(variant, { configured: true, patches });
      });
    }
  }
  data.cardDefaultsRevision = SCORE_CARD_DEFAULTS_REVISION;
  return data;
}
