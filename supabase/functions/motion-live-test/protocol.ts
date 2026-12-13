// GÉNÉRÉ par scripts/motion-protocol-sync.mjs depuis pulse-v14-src/motion-protocol.mjs.
// Ne pas modifier à la main : éditer la source puis relancer le script.
export const SPEC:any={
 "protocol": {
  "id": "KOMO_MOTION",
  "version": "3.0.0",
  "code": "KOMO_MOTION_V3",
  "mode": "TRACKS",
  "device_set": [
   "humantrak",
   "forcedecks_mini",
   "dynamo_plus",
   "stopwatch",
   "tape",
   "box"
  ]
 },
 "steps": [
  {
   "id": "dynamo_grip",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "grip_left_n",
     "min": 0,
     "max": 1300,
     "decimals": 1
    },
    {
     "key": "grip_right_n",
     "min": 0,
     "max": 1300,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "grip_left_n",
    "grip_right_n"
   ]
  },
  {
   "id": "dynamo_knee_ext",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "knee_ext_left_n",
     "min": 0,
     "max": 2500,
     "decimals": 1
    },
    {
     "key": "knee_ext_right_n",
     "min": 0,
     "max": 2500,
     "decimals": 1
    },
    {
     "key": "knee_pad_distance_cm",
     "min": 0,
     "max": 60,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "pair": [
    "knee_ext_left_n",
    "knee_ext_right_n"
   ]
  },
  {
   "id": "dynamo_knee_flex",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete",
    "locomotor_longevity"
   ],
   "fields": [
    {
     "key": "knee_flex_left_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    },
    {
     "key": "knee_flex_right_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "knee_flex_left_n",
    "knee_flex_right_n"
   ]
  },
  {
   "id": "dynamo_hip_abd",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete",
    "locomotor_longevity"
   ],
   "fields": [
    {
     "key": "hip_abd_left_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    },
    {
     "key": "hip_abd_right_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "hip_abd_left_n",
    "hip_abd_right_n"
   ],
   "method": "HIP_ABD_SEATED_90"
  },
  {
   "id": "dynamo_hip_flex",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "complete",
    "locomotor_longevity"
   ],
   "fields": [
    {
     "key": "hip_flex_left_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    },
    {
     "key": "hip_flex_right_n",
     "min": 0,
     "max": 2000,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "hip_flex_left_n",
    "hip_flex_right_n"
   ]
  },
  {
   "id": "dynamo_elbow_flex",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "complete"
   ],
   "fields": [
    {
     "key": "elbow_flex_left_n",
     "min": 0,
     "max": 1500,
     "decimals": 1
    },
    {
     "key": "elbow_flex_right_n",
     "min": 0,
     "max": 1500,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "elbow_flex_left_n",
    "elbow_flex_right_n"
   ]
  },
  {
   "id": "ht_dorsiflexion",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "ht_df_left_deg",
     "min": 0,
     "max": 75,
     "decimals": 1
    },
    {
     "key": "ht_df_right_deg",
     "min": 0,
     "max": 75,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "ht_df_left_deg",
    "ht_df_right_deg"
   ]
  },
  {
   "id": "ht_hip_rotation",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "ht_hip_ir_left_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    },
    {
     "key": "ht_hip_ir_right_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    },
    {
     "key": "ht_hip_er_left_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    },
    {
     "key": "ht_hip_er_right_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "ht_hip_ir_left_deg",
    "ht_hip_ir_right_deg"
   ]
  },
  {
   "id": "ht_squat",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete"
   ],
   "fields": [
    {
     "key": "sq_knee_left_deg",
     "min": 0,
     "max": 170,
     "decimals": 1
    },
    {
     "key": "sq_knee_right_deg",
     "min": 0,
     "max": 170,
     "decimals": 1
    },
    {
     "key": "sq_trunk_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    },
    {
     "key": "sq_valgus_left_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "sq_valgus_right_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "pair": [
    "sq_knee_left_deg",
    "sq_knee_right_deg"
   ]
  },
  {
   "id": "ht_overhead_squat",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "ohs_knee_left_deg",
     "min": 0,
     "max": 170,
     "decimals": 1
    },
    {
     "key": "ohs_knee_right_deg",
     "min": 0,
     "max": 170,
     "decimals": 1
    },
    {
     "key": "ohs_trunk_deg",
     "min": 0,
     "max": 90,
     "decimals": 1
    },
    {
     "key": "ohs_valgus_left_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "ohs_valgus_right_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "ohs_shoulder_deg",
     "min": 0,
     "max": 200,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "pair": [
    "ohs_knee_left_deg",
    "ohs_knee_right_deg"
   ]
  },
  {
   "id": "ht_single_leg_squat",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "slsq_knee_left_deg",
     "min": 0,
     "max": 150,
     "decimals": 1
    },
    {
     "key": "slsq_knee_right_deg",
     "min": 0,
     "max": 150,
     "decimals": 1
    },
    {
     "key": "slsq_valgus_left_deg",
     "min": -30,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "slsq_valgus_right_deg",
     "min": -30,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "slsq_pelvis_left_deg",
     "min": -30,
     "max": 30,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "slsq_pelvis_right_deg",
     "min": -30,
     "max": 30,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "pair": [
    "slsq_knee_left_deg",
    "slsq_knee_right_deg"
   ]
  },
  {
   "id": "anthropometry",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "body_mass_kg",
     "min": 25,
     "max": 250,
     "decimals": 1
    },
    {
     "key": "height_cm",
     "min": 100,
     "max": 230,
     "decimals": 1
    }
   ],
   "choices": [
    {
     "key": "footwear",
     "options": [
      "barefoot",
      "socks",
      "shoes"
     ]
    },
    {
     "key": "walking_aid",
     "options": [
      "none",
      "cane",
      "walker",
      "other"
     ]
    }
   ]
  },
  {
   "id": "fd_quiet_stand",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity"
   ],
   "fields": [
    {
     "key": "fd_qs_cop_ml_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1
    },
    {
     "key": "fd_qs_cop_ap_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1
    },
    {
     "key": "fd_qs_velocity_mms",
     "min": 0,
     "max": 1000,
     "decimals": 1
    },
    {
     "key": "fd_qs_asym_pct",
     "min": 0,
     "max": 100,
     "decimals": 1
    }
   ],
   "choices": [
    {
     "key": "fd_qs_asym_side",
     "options": [
      "left",
      "right",
      "balanced"
     ]
    }
   ]
  },
  {
   "id": "fd_quiet_stand_ec",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity"
   ],
   "fields": [
    {
     "key": "fd_qsec_cop_ml_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1
    },
    {
     "key": "fd_qsec_cop_ap_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1
    },
    {
     "key": "fd_qsec_velocity_mms",
     "min": 0,
     "max": 1000,
     "decimals": 1
    }
   ],
   "choices": []
  },
  {
   "id": "fd_sts",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "fd_sts_time_to_stand_s",
     "min": 0,
     "max": 20,
     "decimals": 2
    },
    {
     "key": "fd_sts_asym_pct",
     "min": 0,
     "max": 100,
     "decimals": 1
    }
   ],
   "choices": [
    {
     "key": "fd_sts_asym_side",
     "options": [
      "left",
      "right",
      "balanced"
     ]
    }
   ]
  },
  {
   "id": "unipodal_left",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "sls_left_hold_s",
     "min": 0,
     "max": 30,
     "decimals": 1
    },
    {
     "key": "sls_left_velocity_mms",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "sls_left_cop_ml_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "sls_left_cop_ap_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "method": "SLS_FORCEDECKS_EO_30S_BEST_OF_2",
   "value_field": "sls_left_hold_s"
  },
  {
   "id": "unipodal_right",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "sls_right_hold_s",
     "min": 0,
     "max": 30,
     "decimals": 1
    },
    {
     "key": "sls_right_velocity_mms",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "sls_right_cop_ml_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "sls_right_cop_ap_mm",
     "min": 0,
     "max": 1000,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": [],
   "method": "SLS_FORCEDECKS_EO_30S_BEST_OF_2",
   "value_field": "sls_right_hold_s"
  },
  {
   "id": "fd_cmj",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "cmj_height_cm",
     "min": 0,
     "max": 80,
     "decimals": 1
    },
    {
     "key": "cmj_peak_power_wkg",
     "min": 0,
     "max": 100,
     "decimals": 1
    },
    {
     "key": "cmj_rsimod",
     "min": 0,
     "max": 3,
     "decimals": 2,
     "optional": true
    },
    {
     "key": "cmj_asym_pct",
     "min": 0,
     "max": 100,
     "decimals": 1,
     "optional": true
    }
   ],
   "choices": []
  },
  {
   "id": "fd_sl_jump",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "slj_left_cm",
     "min": 0,
     "max": 60,
     "decimals": 1
    },
    {
     "key": "slj_right_cm",
     "min": 0,
     "max": 60,
     "decimals": 1
    }
   ],
   "choices": [],
   "pair": [
    "slj_left_cm",
    "slj_right_cm"
   ]
  },
  {
   "id": "fd_drop_jump",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "dj_rsi",
     "min": 0,
     "max": 5,
     "decimals": 2
    },
    {
     "key": "dj_height_cm",
     "min": 0,
     "max": 80,
     "decimals": 1
    },
    {
     "key": "dj_contact_ms",
     "min": 80,
     "max": 1500,
     "decimals": 0
    }
   ],
   "choices": [
    {
     "key": "dj_box",
     "options": [
      "20",
      "30",
      "40"
     ]
    }
   ]
  },
  {
   "id": "gait_4m",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "complete",
    "locomotor_longevity",
    "komo20"
   ],
   "fields": [
    {
     "key": "gait_4m_s_1",
     "min": 1,
     "max": 30,
     "decimals": 2
    },
    {
     "key": "gait_4m_s_2",
     "min": 1,
     "max": 30,
     "decimals": 2
    }
   ],
   "choices": [],
   "method": "GAIT_4M_STANDING_START_BEST_OF_2"
  },
  {
   "id": "posture_photography",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "locomotor_longevity"
   ],
   "fields": [],
   "choices": [
    {
     "key": "pp_front_status",
     "options": [
      "captured",
      "not_captured",
      "not_interpretable"
     ]
    },
    {
     "key": "pp_profile_status",
     "options": [
      "captured",
      "not_captured",
      "not_interpretable"
     ]
    },
    {
     "key": "pp_posterior_status",
     "options": [
      "captured",
      "not_captured",
      "not_interpretable"
     ]
    }
   ]
  },
  {
   "id": "ht_gait",
   "kind": "fields",
   "duration": 0,
   "tracks": [
    "longevity",
    "performance",
    "complete"
   ],
   "fields": [
    {
     "key": "htg_hip_ext_left_deg",
     "min": -30,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "htg_hip_ext_right_deg",
     "min": -30,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "htg_knee_left_deg",
     "min": 0,
     "max": 100,
     "decimals": 1
    },
    {
     "key": "htg_knee_right_deg",
     "min": 0,
     "max": 100,
     "decimals": 1
    }
   ],
   "choices": [
    {
     "key": "htg_pattern",
     "options": [
      "regular",
      "asymmetric",
      "cautious",
      "not_interpretable"
     ]
    }
   ],
   "pair": [
    "htg_knee_left_deg",
    "htg_knee_right_deg"
   ],
   "method": "HT_CUSTOM_GAIT_SIDE_V1"
  },
  {
   "id": "sts",
   "kind": "count",
   "duration": 30,
   "tracks": [
    "longevity",
    "complete"
   ],
   "unit": "repetitions",
   "max": 100,
   "integer": true
  }
 ],
 "complements": [
  {
   "id": "posture_photo",
   "kind": "fields",
   "duration": 0,
   "fields": [
    {
     "key": "pp_head_forward_deg",
     "min": -45,
     "max": 80,
     "decimals": 1
    },
    {
     "key": "pp_trunk_lean_deg",
     "min": -45,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "pp_hip_shift_deg",
     "min": -45,
     "max": 45,
     "decimals": 1
    },
    {
     "key": "pp_knee_flex_deg",
     "min": -30,
     "max": 60,
     "decimals": 1
    },
    {
     "key": "pp_global_lean_deg",
     "min": -30,
     "max": 30,
     "decimals": 1
    }
   ],
   "choices": [
    {
     "key": "pp_observation",
     "options": [
      "neutral",
      "apparent_offset",
      "not_interpretable"
     ]
    },
    {
     "key": "pp_side",
     "options": [
      "right",
      "left"
     ]
    }
   ]
  },
  {
   "id": "video_gait",
   "kind": "fields",
   "duration": 0,
   "fields": [
    {
     "key": "vg_speed_ms",
     "min": 0.1,
     "max": 3,
     "decimals": 2
    },
    {
     "key": "vg_cadence_spm",
     "min": 30,
     "max": 200,
     "decimals": 1
    },
    {
     "key": "vg_step_left_cm",
     "min": 10,
     "max": 150,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_step_right_cm",
     "min": 10,
     "max": 150,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_stride_time_s",
     "min": 0.5,
     "max": 3,
     "decimals": 2,
     "optional": true
    },
    {
     "key": "vg_stance_left_pct",
     "min": 40,
     "max": 90,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_stance_right_pct",
     "min": 40,
     "max": 90,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_double_support_pct",
     "min": 0,
     "max": 70,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_stride_cv_pct",
     "min": 0,
     "max": 40,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_knee_swing_left_deg",
     "min": 0,
     "max": 100,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_knee_swing_right_deg",
     "min": 0,
     "max": 100,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_hip_ext_left_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_hip_ext_right_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_trunk_lean_deg",
     "min": -30,
     "max": 45,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_arm_swing_left_deg",
     "min": 0,
     "max": 120,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_arm_swing_right_deg",
     "min": 0,
     "max": 120,
     "decimals": 1,
     "optional": true
    },
    {
     "key": "vg_cycles",
     "min": 0,
     "max": 200,
     "decimals": 0,
     "optional": true
    }
   ],
   "choices": [
    {
     "key": "vg_quality",
     "options": [
      "good",
      "acceptable",
      "insufficient"
     ]
    },
    {
     "key": "vg_calibration",
     "options": [
      "markers",
      "height",
      "fov"
     ]
    }
   ],
   "method": "VIDEO_GAIT_SAGITTAL_3M2_V1"
  }
 ],
 "skip_reasons": [
  "safety",
  "pain",
  "refusal",
  "device_unavailable",
  "technical_error",
  "other",
  "not_in_track"
 ],
 "tracks": [
  "longevity",
  "locomotor_longevity",
  "komo20",
  "performance",
  "complete"
 ]
};
