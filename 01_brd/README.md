# BuildZync Second Brain — BRD / URS Markdown Files

This package can be copied directly into `buildzync-second-brain/`.

## Folder layout

```text
01_brd/
├── master_brd/
│   └── BuildZync_Master_BRD_v2.2_Final_Corrected.md
├── owner_urs/
│   └── BuildZync_Owner_URS_v2.2_Final_Corrected.md
├── contractor_urs+ supervisor_urs/
│   ├── BuildZync_Contractor_URS_v2.2_Final_Corrected.md
│   └── BuildZync_Site_Supervisor_URS_v2.1_Source_Converted.md
└── admin_urs/
    └── BuildZync_Admin_URS_v2.2_Final_Corrected.md
```

## Document status and source fidelity

- Master BRD, Owner URS, Contractor URS, and Admin URS are unchanged copies of the available v2.2 Final Corrected Markdown documents.
- Site Supervisor URS is a **Markdown conversion of the original v2.1 DOCX source**, not a newly approved v2.2 Supervisor edition. The Contractor v2.2 document already contains current restricted-Supervisor requirements, but it explicitly does not replace the historical separate Supervisor URS. Consult both for Supervisor functionality; where they conflict, follow the Master BRD v2.2 and current corrected UI handovers and record the decision. Do **not** call the Supervisor v2.1 source a v2.2 final.
- Historical v2.2 BRD/URS text mentions older API v2.3 and Database v3.1 as references; the current technical design documents are API v2.4 and Database v3.2. This package does not silently rewrite those historical references or mark old technical references as implementation proof.
- All documents are **requirements/design references**, not proof that code is implemented or tests have passed.
