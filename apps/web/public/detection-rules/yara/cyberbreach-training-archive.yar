rule CyberBreach_Synthetic_Training_Archive
{
    meta:
        description = "Matches the harmless header marker in the supplied synthetic training text file."
        author = "CyberBreach Training"
        date = "2026-12-10"
        purpose = "Demonstrates a narrow YARA rule against a known benign fixture."
    strings:
        $header = "CB-TRAINING-ARCHIVE-V1" ascii
        $marker = "SYNTHETIC_ONLY_NOT_MALWARE" ascii
    condition:
        all of them
}
