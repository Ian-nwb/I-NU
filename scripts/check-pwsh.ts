/**
 * Compares our small PowerShell with the real one: npm run check:pwsh [part of a name]
 * Needs pwsh on this computer (PWSH=/path/to/pwsh). Services and Active Directory are not there on Linux, so this is about the language, the pipe, and the tables.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Windows } from '../src/lang/win/index.ts';

const pwsh = process.env.PWSH ?? 'pwsh';
const SHOP = `'Name,Price,Stock,Kind','Barako,140,12,Coffee','Americano,120,40,Coffee','Ensaymada,45,9,Bread','Pandesal,5,200,Bread','Tsokolate,95,0,Drink'`;
/** Every line is typed into both. Lines that begin with + belong to the one before. */
const SCENES: Record<string, string> = {
  values: `
    1 + 2; 7 / 2; 6 / 2; 7 % 3; 2 * 3.5; 10 - 2.5; 1/3
    '5' + 3; 5 + '3'; 'a' * 3; 1..5; 5..1
    [int]'12' + 1; [int]3.7; [int]2.5; [int]3.5; [string]5 + 1; [double]'2.50'; [bool]0; [bool]'x'
    $a = 5; $a += 2; $a; $a++; $a; $b, $c = 1, 2; "$b $c"; $null -eq $nothing
    1KB; 2MB; 1.5GB / 1MB; 0x1F
    "Hi $a, $(1 + 1), \`$a, 'x', ""q"""; 'single $a'; "tab\`tend"; 'it''s'
    $d = [datetime]'2026-06-01 09:05'; "$d"; $d; $d.AddDays(30); $d.DayOfWeek; $d.ToString('yyyy-MM-dd'); $d.AddMonths(-1).Month
    ($d.AddDays(2) - $d).TotalHours; Get-Date $d -Format 'dd MMM yyyy HH:mm'; Get-Date $d -Format 'h:mm tt'
    [math]::Round(2.567, 1); [math]::Max(3, 8); [math]::Floor(7.9); [math]::Round(2.5); [math]::Ceiling(1.1)
    $x = @(); $x += 1; $x += 2; $x.Count; $x[-1]; $x; @(1).Count; (1, 2, 3)[1..2]
  `,
  comparing: `
    '10' -gt 9; 10 -gt '9'; 'a' -eq 'A'; 'a' -ceq 'A'; 1, 2, 3, 2 -eq 2; 'x' -ne 'y'; 5 -ge 5
    'web12' -like 'web*'; 'web12' -match '^web(\\d+)$'; $Matches[1]; 'a-b-c' -replace '-', '+'; 'a,b;c' -split '[,;]'
    1, 2, 3 -contains 2; 2 -in 1, 2, 3; 5 -notin 1..3; 'Ana' -in 'ana', 'ben'; -not $true; !$false
    $true -and $false; $true -or $false; (1 -lt 2) -and ('b' -gt 'a'); 'one two' -split ' '; -join ('a', 'b'); 'a', 'b' -join '-'
    if (@()) { 'yes' } else { 'no' }; if ('') { 'yes' } else { 'no' }; if ('0') { 'yes' } else { 'no' }; if (0) { 'yes' } else { 'no' }
    '{0:N2} {1,-6}| {2,5}|' -f 1234.567, 'ab', 7; '{0:D3} {1:P1} {2:N0}' -f 7, 0.256, 1234567; '{0:yyyy-MM}' -f [datetime]'2026-06-01'
  `,
  objects: `
    $p = [pscustomobject]@{ Name = 'Ana'; Age = 20 }; $p; $p.Age; $p.Name.ToUpper(); "$p"
    $p.Age = 21; $p | Format-List; $p | Select-Object Name; $p | Select-Object *, @{ Name = 'Next'; Expression = { $_.Age + 1 } }
    $h = @{ b = 2 }; $h.a = 1; $h['c'] = 3; $h.Count; $h.b; $h.ContainsKey('a'); $h.Remove('b'); $h.Keys | Sort-Object
    @{ one = 1 }
    [pscustomobject]@{ A = 1; B = 2; C = 3; D = 4; E = 5 }
    [pscustomobject]@{ A = 1.5; B = $true; C = $null; D = 'x' }, [pscustomobject]@{ A = 20; B = $false; C = 1; D = 'long text' }
    [pscustomobject]@{ L = 1, 2, 3, 4, 5; W = [datetime]'2026-06-01'; T = 'y' }
    $all = 'Ana', 'Ben' | ForEach-Object { [pscustomobject]@{ Name = $_; Long = $_.Length } }; $all.Name; $all.Count; $all[1].Name; $all
    [ordered]@{ z = 1; a = 2 }
    $p | Add-Member -NotePropertyName City -NotePropertyValue Cebu; $p
  `,
  pipe: `
    $menu = ${SHOP} | ConvertFrom-Csv; $menu
    $menu | Where-Object Kind -eq 'Bread'; $menu | Where-Object { [int]$_.Stock -lt 10 } | Select-Object Name, Stock
    $menu | Where-Object Stock -lt 10 | Select-Object -ExpandProperty Name
    $menu | Sort-Object { [int]$_.Price } -Descending | Select-Object -First 2; $menu | Sort-Object Price | Select-Object Name, Price
    $menu | Group-Object Kind; $menu | Group-Object Kind -NoElement | Sort-Object Count -Descending; ($menu | Group-Object Kind)[0].Group.Name
    $menu | Measure-Object Price -Sum -Average -Maximum -Minimum; ($menu | Measure-Object).Count; ($menu | Measure-Object Stock -Sum).Sum
    $menu | ForEach-Object { "$($_.Name): $([int]$_.Price * 2)" }; $menu | ForEach-Object Name
    $menu | Select-Object Name, @{ n = 'Value'; e = { [int]$_.Price * [int]$_.Stock } } | Sort-Object Value -Descending
    $menu | Select-Object -Last 1; $menu | Select-Object -Skip 3 | Select-Object Name; 3, 1, 2, 3 | Sort-Object -Unique; 1..10 | Select-Object -First 2 -Skip 4
    $menu | Format-Table Name, Price; $menu | Format-Table Name, Price -HideTableHeaders; $menu[0] | Format-List Name, Kind
    'b', 'a', 'C' | Sort-Object; 10, 9, '8' | Sort-Object; 'one two', 'three' | Measure-Object -Word -Character -Line
    Compare-Object ('a', 'b', 'c') ('b', 'c', 'd'); $menu | Where-Object { $_.Kind -eq 'Coffee' -and [int]$_.Price -gt 130 }
    $menu | ConvertTo-Csv | Select-Object -First 2; $menu[0..1] | Select-Object Name, Price | ConvertTo-Json; '{"a":1,"b":[1,2],"c":{"d":"x"}}' | ConvertFrom-Json
    1..5 | Where-Object { $_ % 2 } | ForEach-Object { $_ * 10 } | Measure-Object -Sum | Select-Object -ExpandProperty Sum
    $menu | Select-Object Name, Price, Stock, Kind, @{ n = 'X'; e = { 1 } } -First 1; $menu.Where({ $_.Name -like 'A*' }).Name
  `,
  flow: `
    if (5 -gt 3) { 'a' } elseif (1) { 'b' } else { 'c' }; foreach ($i in 1..3) { if ($i -eq 2) { continue }; "i=$i" }
    for ($i = 0; $i -lt 3; $i++) { $i }; $i = 0; while ($i -lt 2) { $i++; $i }; do { $i-- } until ($i -le 0); $i
    foreach ($n in 'x', 'y') { foreach ($m in 1, 2) { "$n$m" } }; $r = foreach ($i in 1..3) { $i * $i }; $r -join ' '
    switch ('b') { 'a' { 1 } 'b' { 2 } default { 3 } }; switch (7) { { $_ -gt 5 } { 'big' } default { 'small' } }
    function Get-Double { param([int]$Number = 2) $Number * 2 }; Get-Double 5; Get-Double -Number 7; Get-Double; Get-Double -Num 1
    function Say($who, $what) { return "$who says $what"; 'never' }; Say Ana hi; Say -what x -who Ben
    try { throw 'broken' } catch { "caught: $($_.Exception.Message)" } finally { 'end' }; try { [int]'x' } catch { 'no number' }
    try { Get-Content /nope/x -ErrorAction Stop } catch { 'file is gone' }; Get-Content /nope/x -ErrorAction SilentlyContinue; 'goes on'; $?
    $p = @{ Object = 'splat' }; Write-Host @p; & { 'block' }; $f = { param($x) $x + 1 }; & $f 4
    1, 2, 3 | ForEach-Object -Begin { $s = 0 } -Process { $s += $_ } -End { "sum $s" }; $null = 5; 5 | Out-Null; Write-Warning 'careful'
    function outer { $x = 1; inner; $x }; function inner { $x = 5 }; outer; $x = 9; function see { $x }; see
  `,
  'narrow tables': `
    [pscustomobject]@{ Name = 'Benjamin Alexander'; Department = 'Human Resources'; Title = 'Assistant to the regional manager'; Office = 'Manila' }
    [pscustomobject]@{ N = 5; Long = 'x' * 70; Z = 'end' }; [pscustomobject]@{ Text = 'one two three four five six seven eight nine ten eleven'; B = 2 }
    [pscustomobject]@{ Name = 'a'; Text = 'one two three four five six seven eight nine ten eleven twelve' } | Format-List
    [pscustomobject]@{ Name = 'a'; Text = 'one two three four five six seven eight nine ten eleven twelve' } | Format-Table -Wrap
    'text'; [pscustomobject]@{ A = 1 }; 'more'; [pscustomobject]@{ A = 2 }
    [pscustomobject]@{ Size = 1234567 }, [pscustomobject]@{ Size = 5 }; [pscustomobject]@{ A = '1' }, [pscustomobject]@{ A = '22' }
  `,
  mistakes: `
    Get-Sevice; 'after'
    'x'.Foo()
    $nope.ToUpper()
    1 / 0
    if ($a { 1 }
    'open
    Get-Date -Fromat x
    Get-ChildItem /nope/nope
    'a' - 1
    [int]'abc'
    Select-Object -Frist 1
    1..3 | Measure-Object -Property Size -Sum
    $a = 1; $a.Size = 5
    Write-Error 'bad'
    @(1,2,3
  `,
  text: `
    'Kape Barako'.Split(' ')[1]; 'Hello'.Substring(1, 3); 'Hello'.Replace('l', 'L'); '  x '.Trim() + '|'; 'abc'.Contains('b'); 'abc'.IndexOf('c'); 'x'.PadLeft(4) + '|'
    'one', 'two', 'three' | Select-String 't'; 'a1', 'b2' -match '\\d'; 'one', 'two' -like 't*'; [string]::IsNullOrEmpty('')
    "$('a', 'b')"; "$(1..3)"; "{0}" -f 5; 'A', 'b' | ForEach-Object ToUpper; ('a b c' -split ' ').Count; 'abc'[0]; 'abc'[-1]; 'abc'.Length
    $t = 'Name: Ana'; $t -replace '^Name: (.*)$', '$1!'; $t.StartsWith('Name'); 'a.b' -split '\\.'; 'x=1' -match '(?<key>\\w)=(?<val>\\d)'; $Matches.val
  `,
};
const only = process.argv[2];
let all = 0;
let wrong = 0;
for (const [name, text] of Object.entries(SCENES)) {
  if (only && !name.includes(only)) continue;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const dir = mkdtempSync(join(tmpdir(), 'uni-pwsh-'));
  // Every line goes through the parser by itself, as at the prompt. Its things are laid out for a window of 50 letters.
  const script = [
    "$PSStyle.OutputRendering = 'PlainText'; [cultureinfo]::CurrentCulture = [cultureinfo]::GetCultureInfo('en-US'); $env:TZ = 'Asia/Manila'; $ErrorView = 'ConciseView'",
    ...lines.map((l) => {
      const q = l.replace(/'/g, "''");
      return `try { $__b = [scriptblock]::Create('${q}'); . $__b *>&1 | ForEach-Object { if ($_ -is [System.Management.Automation.ErrorRecord]) { "!! $($_.Exception.Message)" } elseif ($_ -is [System.Management.Automation.WarningRecord]) { "WARNING: $_" } else { $_ } } | Out-String -Width 50 } catch { "!! $($_.Exception.InnerException ? $_.Exception.InnerException.Message : $_.Exception.Message)" }; [Console]::Write([char]2)`;
    }),
  ].join('\n');
  writeFileSync(join(dir, 'a.ps1'), script);
  const r = spawnSync(pwsh, ['-NoProfile', '-NonInteractive', '-File', join(dir, 'a.ps1')], { encoding: 'utf8', env: { ...process.env, TERM: 'dumb', NO_COLOR: '1', TZ: 'Asia/Manila' } });
  rmSync(dir, { recursive: true, force: true });
  const real = r.stdout.split('\x02');
  const m = new Windows({ name: 'SRV1' });
  const clean = (t: string) =>
    t
      .replace(/\r/g, '')
      .replace(/\u202f/g, ' ')
      // Where exactly a mistake is drawn, and the name in front of it, is not compared. Only the words.
      .replace(/^ParserError:\nLine \|\n.*\n.*\n +\| /m, '!! ')
      .replace(/^(?!WARNING)[A-Za-z][\w-]*: (?=[A-Z@'])(?=.*(is not|cannot|does not|must|Cannot|Attempted|failed|found|because|bad$))/gm, '!! ')
      .replace(/^Write-Error: /m, '!! ')
      .replace(/^!! (Exception setting "Size": )?"?At line:\d+ char:\d+\n.*\n.*~\n/m, '!! ')
      .replace(/^At line:.*\n.*\n.*~+.*\n/gm, '')
      .replace(/^!! Exception setting "Size": "(.*)"$/m, '!! $1')
      .replace(/\/nope\/nope|C:\\nope\\nope/g, 'NOPE')
      .replace(/^ +\| /gm, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{2,}/g, '\n')
      .trim();
  lines.forEach((l, i) => {
    all++;
    const [a, b] = [clean(real[i] ?? '(nothing)'), clean(m.now(l))];
    if (a === b) return;
    wrong++;
    console.log(`\n── ${name}: ${l}\nreal:\n${a}\nours:\n${b}`);
  });
  if (r.stderr.trim() && real.length < lines.length) console.log(r.stderr.slice(0, 600));
}
console.log(`\n${all - wrong} of ${all} lines the same`);
if (wrong) process.exitCode = 1;
