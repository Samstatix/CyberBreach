# DNS evidence desk

Open Cyber Labs → DNS evidence desk or visit /labs/dns. Six practice cases use fictional DNS names and documentation-only addresses. Each includes an Ethernet PCAP, a matching browser table, two frame selections, a fact to extract and a conclusion to defend. The findings download contains verified cases only. Case IDs persist in local browser storage. Practice results carry no competitive credit.

## Offline workflow

Download the selected PCAP and open it in Wireshark. Filter on dns.flags.response == 1 to inspect replies. Match a query and response using the transaction ID and reversed endpoints. The browser shows decimal IDs and milliseconds relative to frame 1. Wireshark may show hexadecimal IDs and seconds. See the [DNS field reference](https://www.wireshark.org/docs/dfref/d/dns.html).

Frame numbers stay stable when filtering. The browser search uses literal text, not Wireshark filter syntax. A missing reply means the trace did not record it. These examples do not establish why a packet was missing or who caused an outage.

## Evidence maintenance

Run the following in a Python virtual environment from the repository root.

```sh
python -m pip install dpkt==1.9.8 dnspython==2.9.2
python scripts/build-dns-evidence.py
python scripts/verify-dns-evidence.py
python scripts/check-tshark.py
```

The last command requires TShark on PATH. It reads local files only. GitHub CI compares the decoded DNS fields with the evidence table. The independent dnspython check also verifies timestamps and lengths. Rebuild before browser tests. The Chromium suite compares downloaded bytes with the fixtures and checks the report after reload.
