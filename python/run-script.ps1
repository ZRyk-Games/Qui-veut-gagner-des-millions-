[CmdletBinding()]
param (
    [Parameter(Mandatory=$true)]
    [ValidateSet('convert','analyse')]
    [string] $action,
    [ValidateScript({ Test-Path $_ -PathType Leaf })]
    [string]$file
)

$path = (Resolve-Path -Path $file).Path

if ($action -eq 'analyse') {
    $scriptPython = "analyseLotCsv.py"
} elseif ($action -eq 'convert') {
    $scriptPython = "convertCsvToJson.py"
}
$cmd ="python $scriptPython"
if ($path) {
    $cmd = "$cmd $path"
}
$expr = "Set-Location python && $cmd && Set-Location ..";
Invoke-Expression "$expr"
