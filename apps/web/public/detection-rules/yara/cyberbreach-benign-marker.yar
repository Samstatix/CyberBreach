rule CyberBreach_Benign_Training_Marker
{
    meta:
        description = "Matches only a unique benign marker string used in CyberBreach training fixtures."
        author = "CyberBreach Training"
        date = "2026-12-10"
        purpose = "YARA syntax and workflow practice; not a malware signature."
    strings:
        $marker = "CYBERBREACH_TRAINING_MARKER_V1" ascii
    condition:
        $marker
}
