/** What check-shell.ts types into both. One scene, one fresh home. A line that begins with @ben is typed by somebody else. */
export const SCENES: Record<string, string> = {
  files: `
    pwd
    ls
    mkdir shop
    mkdir shop
    cd shop
    pwd
    echo "Rice 48" > prices.txt
    echo "Soap 20" >> prices.txt
    cat prices.txt
    cat -n prices.txt
    cat nothing.txt
    cp prices.txt old.txt
    ls
    mv old.txt new.txt
    ls
    rm new.txt
    rm new.txt
    mkdir -p a/b/c
    rmdir a
    rm a
    rm -r a
    ls
    cd ..
    cd nowhere
    cd shop/prices.txt
    ls shop
    ls nowhere
    cp shop copy
    cp -r shop copy
    ls copy
    touch one two three
    ls
    ls -1
    rm one two four
    ls -a copy
    mv three copy/
    ls copy
    mv nothing copy
    cp
    cp one
    rm
    mkdir
    ls -z
    echo *
    echo copy/*
    echo *.md
    basename /home/ana/shop/prices.txt
    dirname /home/ana/shop/prices.txt
    foo
    echo $?
    ls -d copy shop
    rm -r copy shop
    ls
  `,
  long: `
    touch adobo banana.txt cherry.txt durian elephant.md fish.txt guava.txt halo-halo.txt
    ls
    ls *.txt
    ls d* e*
    ls -r
    touch a b c d e f g h i j k l m n o p q r s t u v w x y z
    ls
    mkdir box
    touch box/1 box/2
    ls -R box
    ls box adobo
    ls -p box
  `,
  text: `
    printf 'Rice 48\\nSoap 20\\nEgg 8\\nSardines 25\\nRice 48\\n' > list
    wc list
    wc -l list
    wc -w list
    wc -l < list
    cat list | wc
    sort list
    sort -r list
    sort -k2 -n list
    sort -k2 -nr list
    sort -t' ' -k2,2n list
    sort list | uniq
    sort list | uniq -c
    sort list | uniq -c | sort -rn
    sort list | uniq -d
    sort -u list
    head -2 list
    head -n 1 list
    tail -2 list
    tail -n +3 list
    tail -n 1 list
    head -c 4 list
    head -n -1 list
    grep Rice list
    grep -n Rice list
    grep -c Rice list
    grep -v Rice list
    grep -i RICE list
    grep rice list
    echo $?
    grep '^S' list
    grep '8$' list
    grep -E 'Rice|Egg' list
    grep 'Rice\\|Egg' list
    grep -o '[0-9]*' list
    grep -E '[0-9]{2}' list
    grep -w 8 list
    grep -A1 Soap list
    grep -B1 Egg list
    grep -C1 Egg list
    cut -d' ' -f1 list
    cut -d' ' -f2 list
    cut -c1-3 list
    cut -c 2- list
    tr a-z A-Z < list
    tr -d 0-9 < list
    echo "a   b    c" | tr -s ' '
    echo hello | tr 'a-y' 'b-z'
    sed 's/Rice/Bigas/' list
    sed -n '2,3p' list
    sed '/Rice/d' list
    sed '1d' list
    sed '$d' list
    sed -n '$p' list
    sed 's/[0-9]\\+/&.00/' list
    sed -E 's/([A-Za-z]+) ([0-9]+)/\\2 \\1/' list
    sed 's/e/E/g' list
    sed -i 's/Egg/Itlog/' list
    cat list
    tac list
    rev list
    nl list
    cat list | tee copy | head -1
    wc -l list copy
    head -1 list copy
    grep Rice list copy
    grep -l Rice list copy
    grep -h Rice list copy
    diff list copy
    echo "Milk 90" >> copy
    diff list copy
    sed -i 's/Soap 20/Soap 22/' copy
    diff list copy
    diff copy list
    paste list copy
    seq 5
    seq 2 4
    seq 0 5 20
    seq -s, 5
    echo -n hi
    echo -e 'a\\tb\\nc'
    printf '%s-%d\\n' a 1 b 2
    printf '%5d|%-5s|%05.1f\\n' 42 ab 3.14159
    echo one two three | xargs -n1 echo item
    printf 'a\\nb\\n' | xargs -I{} echo "<{}>"
    md5sum list
    sha1sum list
    sha256sum list
    echo hello | base64
    echo aGVsbG8K | base64 -d
  `,
  shell: `
    x=5
    echo $x
    echo "$x pesos"
    echo '$x pesos'
    echo \${x}00
    y="a  b"
    echo $y
    echo "$y"
    echo $((x + 3))
    echo $((x * 2 - 1))
    echo $((7 / 2)) $((7 % 2)) $((2 ** 8))
    x=$((x + 1))
    echo $x
    echo $(echo hi | tr a-z A-Z)
    n=$(ls | wc -l)
    echo "$n files"
    echo {a,b,c}
    echo file{1..3}.txt
    echo {01..03}
    true && echo yes
    false && echo yes
    false || echo no
    true; echo $?
    false; echo $?
    if [ $x -gt 5 ]; then echo big; else echo small; fi
    if [ -f nothing ]; then echo there; else echo gone; fi
    for i in 1 2 3; do echo "n $i"; done
    for f in a b; do touch $f.txt; done
    for f in *.txt; do echo "\${f%.txt}"; done
    i=0; while [ $i -lt 3 ]; do echo $i; i=$((i + 1)); done
    case $x in 5) echo five;; 6|7) echo six;; *) echo else;; esac
    [ "$x" = 6 ] && echo same
    [ "$x" != 6 ]; echo $?
    [ -z "" ] && echo empty
    [ -n "a" ] && echo full
    [ 3 -lt 10 ] && echo less
    test -d /tmp && echo folder
    greet() { echo "Hi $1, you have $2"; }
    greet Ana 5
    f=photo.tar.gz
    echo \${f%.gz} \${f%%.*} \${f#*.} \${f##*.}
    echo \${#f}
    echo \${f/photo/video}
    echo \${nope:-nothing}
    echo \${f:0:5}
    name="Ana Reyes"; echo "\${name,,} \${name^^}"
    echo a > one; cat one
    cat < one
    ls nothing 2> err; cat err
    ls nothing 2>/dev/null
    ls nothing > both 2>&1; cat both
    echo "3 4" | while read a b; do echo $((a + b)); done
    printf 'x 1\\ny 2\\n' > t; while read a b; do echo "$b$a"; done < t
    (cd /tmp; pwd); pwd
    { echo 1; echo 2; } | wc -l
    ! true; echo $?
    printf '#!/bin/bash\\necho "I am $0"\\necho "$# words: $@"\\nexit 3\\n' > s.sh
    ./s.sh a b
    chmod +x s.sh
    ./s.sh a b
    echo $?
    bash s.sh "x y" z
    echo "a b" c | wc -w
    echo a\\ b
    echo "quote: \\"x\\""
    echo $HOME ~
    echo $nothing-
    unset x; echo "[$x]"
    export z=9; bash -c 'echo $z'
    w=8; bash -c 'echo [$w]'
    set -- p q r; echo $# $2
    set -- 'a b' c; for i in "$@"; do echo "$i"; done
    echo "$(date +%Y | wc -c)"
    let k=4+5; echo $k
    until [ $k -gt 10 ]; do k=$((k+1)); done; echo $k
    for i in 1 2 3 4 5; do if [ $i = 3 ]; then continue; fi; if [ $i = 5 ]; then break; fi; echo $i; done
  `,
  find: `
    mkdir -p web/css web/img docs
    touch web/index.html web/css/a.css web/img/x.png docs/read.md docs/old.txt
    echo 12345 > docs/five.txt
    find .
    find web -type d
    find . -name '*.txt'
    find . -type f -name '*.css'
    find docs -empty
    find . -size +0c -type f
    find . -maxdepth 1
    find . -iname 'READ*'
    find . -name '*.png' -o -name '*.md'
    find . -not -name '*.*' -type d
    find docs -name '*.txt' -exec echo got {} \\;
    find docs -name '*.txt' -exec echo {} +
    find nowhere
    find docs -name old.txt -delete
    ls docs
    grep -r 123 docs
    du -a docs | wc -l
    stat -c '%a %n' docs/five.txt
    stat -c '%s %F' docs/five.txt docs
    chmod 600 docs/five.txt
    stat -c '%a %A' docs/five.txt
    chmod u+x,g=r,o-r docs/five.txt
    stat -c '%a %A' docs/five.txt
    chmod a+r docs/five.txt; stat -c %a docs/five.txt
    chmod 9 docs/five.txt
    chmod +x nothing
    ln -s docs/five.txt link
    cat link
    readlink link
    ln docs/five.txt hard
    stat -c %h hard
    ln -s docs/five.txt link
    rm docs/five.txt
    cat link
    cat hard
    tar -cf d.tar docs
    tar -tf d.tar
    rm -r docs
    tar -xf d.tar
    ls docs
    tar -czf d.tgz docs web; tar -tzf d.tgz
    file hard web
    test -L link && echo sign
  `,
  'git first': `
    git status
    git init shop
    cd shop
    git status
    git log
    echo "Rice 48" > prices.txt
    git status
    git add prices.txt
    git status
    git commit -m "First prices"
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    git config user.name
    git commit -m "First prices"
    git status
    git log
    git log --oneline
    echo "Soap 20" >> prices.txt
    git status
    git diff
    git add .
    git diff
    git diff --staged
    git status
    git commit -m "Soap"
    git commit -m "Nothing"
    git log
    git log -1
    git log --oneline -n 1
    git show
    git show --stat
    git show HEAD~1
    git show HEAD:prices.txt
    git show HEAD~1:prices.txt
    git log --stat
    git log -p
    git add nothing
    git add
    git comit
    git log --format='%h %s'
    git log --pretty=format:'%an: %s'
    git log --format=%H -1
    git log --date=short --format='%ad %s'
    git rev-parse HEAD
    git rev-parse --short HEAD
    git cat-file -t HEAD
    git cat-file -p HEAD
    git cat-file -p HEAD^{tree}
    git cat-file -p HEAD:prices.txt
    git ls-files
    git ls-tree HEAD
    git hash-object prices.txt
    git init
    git status -s
    git shortlog -sn HEAD
    cat .git/HEAD
    cat .git/refs/heads/main
  `,
  'git status': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    git status -s
    mkdir src css
    echo a > src/a.txt; echo b > src/b.txt; echo c > css/c.txt; echo d > d.txt
    git status
    git status -s
    git add src
    git status
    git status -s
    git commit -m "Sources"
    git add -A
    git commit -qm "Rest"
    echo a2 >> src/a.txt
    rm d.txt
    echo e > e.txt
    git status
    git status -s
    git status -sb
    cd src
    git status
    git status -s
    cd ..
    git add src/a.txt
    echo a3 >> src/a.txt
    git status
    git status -s
    git add -u
    git status -s
    git commit -am "Both"
    git add .
    mv src/b.txt src/z.txt
    git add .
    git status
    git status -s
    git commit -m "Move"
    git show --stat
    git log --stat -2
    git mv src/z.txt src/y.txt
    git status -s
    git commit -m "Move again"
    git rm src/y.txt
    ls src
    git status
    git commit -m "Remove"
    git rm nothing
    echo x > x.txt
    git add x.txt
    git rm x.txt
    git rm --cached x.txt
    git status -s
    printf '*.log\\nbuild/\\n.env\\n!keep.log\\n' > .gitignore
    mkdir build; touch build/a a.log keep.log .env
    git status
    git add .env
    git add .
    git status -s
    git check-ignore a.log keep.log build/a
    chmod +x x.txt
    git status -s
    git commit -m "Ignore"
    chmod -x x.txt
    git diff
    git commit -am "Mode"
  `,
  'git diff': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    seq 1 20 > n.txt; printf 'one\\ntwo\\nthree\\n' > w.txt
    git add .; git commit -m "Numbers"
    sed -i 's/^3$/three/; s/^17$/seventeen/' n.txt
    git diff
    git diff --stat
    git diff --name-only
    git diff --name-status
    git diff w.txt
    git diff n.txt
    sed -i 's/two/zwei/' w.txt
    git diff --stat
    git diff HEAD
    git diff --shortstat
    git commit -am "Words"
    git diff HEAD~1
    git diff HEAD~1 HEAD
    git diff HEAD~1..HEAD --stat
    echo four >> w.txt; sed -i 1d w.txt
    git diff
    printf 'no newline' > e.txt; git add e.txt
    git diff --staged
    git commit -qam "End"
    printf 'no newline at all' > e.txt
    git diff
    echo "with one" > e.txt
    git diff
    git rm -qf e.txt; git diff --staged
    printf 'function a() {\\n  one\\n  two\\n  three\\n  four\\n  five\\n  six\\n}\\n' > f.js; git add f.js; git commit -qm f
    sed -i 's/six/SIX/' f.js
    git diff
    > f.js
    git diff
    git diff --stat
  `,
  'git branch': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    git branch
    git branch sale
    echo "Rice 48" > prices.txt; git add .; git commit -qm "First"
    git branch
    git branch sale
    git branch
    git branch sale
    git switch sale
    git branch
    git switch sale
    git branch --show-current
    echo "Soap 18" >> prices.txt
    git commit -am "Sale"
    git log --oneline
    git switch main
    cat prices.txt
    git log --oneline
    git log --oneline --all
    git branch -v
    git merge sale
    git log --oneline
    git merge sale
    git branch -d sale
    git branch -d sale
    git switch -c eggs
    git switch -c eggs
    git switch nothing
    git checkout nothing
    echo "Egg 8" > eggs.txt; git add .; git commit -m "Eggs"
    git checkout main
    echo "Milk 90" > milk.txt; git add .; git commit -m "Milk"
    git log --oneline --graph --all
    git merge eggs -m "Merge branch 'eggs'"
    git log --oneline --graph
    git log --graph
    git log --graph --oneline --all --stat
    git show
    git log --merges --oneline
    git log --no-merges --oneline
    git log --first-parent --oneline
    git branch --merged
    git switch -c other HEAD~1
    echo x > x.txt; git add .; git commit -qm x
    git branch -d other
    git switch main
    git branch -d other
    git branch -D other
    git branch -m eggs hen
    git branch
    git branch -m trunk
    git branch
    git switch -
    git switch -
    echo change >> milk.txt
    git switch hen
    git stash
    git switch hen
    git switch trunk
    git stash pop
    git checkout -b fast
    git status -s
    git merge --no-ff hen
    git branch a/b; git branch
    git branch 'bad name'
  `,
  'git conflict': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    printf 'Rice 48\\nSoap 20\\nEgg 8\\n' > prices.txt; git add .; git commit -qm "Prices"
    git switch -qc sale
    sed -i 's/Soap 20/Soap 15/' prices.txt; git commit -qam "Soap cheaper"
    git switch -q main
    sed -i 's/Soap 20/Soap 22/' prices.txt; git commit -qam "Soap dearer"
    git merge sale
    cat prices.txt
    git status
    git status -s
    git diff
    git commit -m x
    git merge sale
    git switch sale
    git merge --abort
    git status
    cat prices.txt
    git merge --abort
    git merge sale
    printf 'Rice 48\\nSoap 18\\nEgg 8\\n' > prices.txt
    git status
    git add prices.txt
    git status
    git commit -m "Merge sale, soap 18"
    git log --oneline --graph
    git status
    git switch -qc a
    sed -i '1s/48/50/' prices.txt; git commit -qam "Rice 50"
    git switch -q main
    sed -i '3s/8/9/' prices.txt; git commit -qam "Egg 9"
    git merge a -m "Merge a"
    cat prices.txt
    git switch -qc del
    git rm -q prices.txt; git commit -qm "No list"
    git switch -q main
    echo "Milk 90" >> prices.txt; git commit -qam "Milk"
    git merge del
    git status
    git merge --abort
    git switch -qc new1; echo one > n.txt; git add .; git commit -qm one
    git switch -q main; echo two > n.txt; git add .; git commit -qm two
    git merge new1
    cat n.txt
    git status -s
    git checkout --ours n.txt; cat n.txt
    git checkout --theirs n.txt; cat n.txt
    git add n.txt
    git commit --no-edit
    git log --oneline --graph
  `,
  'git undo': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    echo one > a.txt; git add .; git commit -qm "One"
    echo two >> a.txt; git commit -qam "Two"
    echo three >> a.txt; git commit -qam "Three"
    echo oops >> a.txt
    git restore a.txt
    cat a.txt
    echo oops >> a.txt; git add .
    git restore --staged a.txt
    git status -s
    git checkout a.txt
    git checkout -- a.txt
    git restore nothing
    git restore --source HEAD~2 a.txt; cat a.txt
    git status -s
    git restore .
    git commit --amend -m "Three, better"
    git log --oneline
    git revert HEAD --no-edit
    cat a.txt
    git log --oneline
    git log -1
    git reset --soft HEAD~1
    git status -s
    git log --oneline
    git reset
    git status -s
    git reset --hard
    git reset --hard HEAD~1
    git log --oneline
    git reflog
    git reset --hard HEAD@{1}
    git log --oneline
    git reset HEAD~1
    git status -s
    git add .; git reset a.txt
    git reset --hard nothing
    git commit -am "Again"
    git checkout HEAD~1
    git status
    git branch
    echo lost > lost.txt; git add .; git commit -qm "Lost"
    git switch main
    git checkout HEAD~1 -- a.txt
    git status
    git clean
    echo j > junk.txt; mkdir d; echo j > d/j
    git clean -n
    git clean -nd
    git clean -f
    git clean -fd
    git commit --amend --no-edit
    git commit --allow-empty -m "Empty"
    git revert --no-edit HEAD~1
    git show --stat
  `,
  'git rebase': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    printf 'a\\nb\\nc\\nd\\ne\\nf\\ng\\n' > t; git add .; git commit -qm "Base"
    git switch -qc work
    sed -i 's/^a$/A/' t; git commit -qam "Big A"
    sed -i 's/^c$/C/' t; git commit -qam "Big C"
    git switch -q main
    sed -i 's/^g$/G/' t; git commit -qam "Big G"
    git log --oneline --graph --all
    git switch -q work
    git rebase main
    git log --oneline --graph --all
    git log -2
    cat t
    git rebase main
    git switch -q main
    git merge work
    git switch -qc two
    sed -i 's/^b$/two/' t; git commit -qam "Two b"
    git switch -q main
    sed -i 's/^b$/main/' t; git commit -qam "Main b"
    git switch -q two
    git rebase main
    cat t
    git status
    git status -s
    git rebase --continue
    git rebase --abort
    git log --oneline -2
    git rebase main
    printf 'A\\nboth\\nC\\nd\\ne\\nf\\nG\\n' > t; git add t
    git status
    git rebase --continue
    git log --oneline --graph --all
    echo x > x; git add x; git commit -qm "Pick me"; echo y > y; git add y; git commit -qm "Not me"
    git switch -q main
    git cherry-pick two~1
    git log --oneline --graph --all
    git cherry-pick two~2
    git cherry-pick --abort
    git log --oneline
    git cherry-pick two~2
    printf 'A\\nyes\\nC\\nd\\ne\\nf\\nG\\n' > t; git add t
    git status
    git cherry-pick --continue
    git log --oneline -3
    git cherry-pick nothing
    echo dirty >> t; git rebase two
  `,
  'git stash': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    git stash
    echo 1 > a; git add .; git commit -qm "One"
    git stash
    echo 2 >> a
    git stash
    git status -s
    git stash list
    git stash show
    git stash show -p
    echo 3 >> a
    git stash -m "three"
    git stash list
    git stash pop
    git stash list
    git restore a
    git stash apply
    git stash list
    git restore a
    git stash drop
    git stash pop
    echo new > b; echo 4 >> a; git add b
    git stash
    ls
    git stash pop
    git status -s
    git commit -qam "Both"
    echo 5 >> a; echo c > c
    git stash -u
    ls
    git stash pop
    git commit -qam "Five"
    echo 6 >> a; git stash -q
    echo six >> a; git commit -qam "Other six"
    git stash pop
    cat a
    git status -s
    git tag v1.0
    git tag
    git tag v1.0
    git tag -a v1.1 -m "Better"
    git tag v0.9 HEAD~1
    git tag
    git tag -l 'v1*'
    git log --oneline -3
    git show v1.1 --stat
    git tag -d v0.9
    git describe
    git describe --tags HEAD~1
  `,
  'git remote': `
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    gh repo create shop --public
    mkdir shop; cd shop; git init -q
    echo "Rice 48" > prices.txt; git add .; git commit -qm "First"
    git push
    git remote
    git remote add origin https://github.com/ana/shop.git
    git remote add origin https://github.com/ana/shop.git
    git remote -v
    git push
    git push -u origin main
    git push
    git status
    git branch -a
    git log --oneline
    echo "Soap 20" >> prices.txt; git commit -qam "Soap"
    git status
    git status -sb
    git push
    @ben git config --global user.name "Ben Santos"
    @ben git config --global user.email ben@mail.example
    @ben git clone https://github.com/ana/shop.git
    @ben cd shop
    @ben echo "Egg 8" > eggs.txt; git add .; git commit -qm "Eggs by Ben"; git push
    git fetch
    git status
    git log --oneline --all
    git merge
    git pull
    @ben echo "Milk 90" > milk.txt; git add .; git commit -qm "Milk by Ben"; git push
    git pull
    git log --oneline --graph
    @ben echo "Egg 9" > eggs.txt; git commit -qam "Dearer eggs"; git push
    echo "Tofu 15" > tofu.txt; git add .; git commit -qm "Tofu"
    git push
    git status
    git pull
    git status
    git pull --no-rebase --no-edit
    git commit --amend -m "Merge both"
    git log --oneline --graph
    git push
    @ben git pull -q; echo "Bread 5" > bread.txt; git add .; git commit -qm "Bread"; git push
    echo "Salt 12" > salt.txt; git add .; git commit -qm "Salt"
    git fetch
    git push
    git pull --rebase
    git log --oneline --graph -4
    git push
    git switch -c feature
    echo f > f.txt; git add .; git commit -qm "Feature"
    git push
    git push -u origin feature
    git branch -a
    git branch -vv
    git switch main
    git branch -vv
    @ben git fetch -q; git switch feature; echo g > g.txt; git add .; git commit -qm "Ben helps"; git push
    git fetch
    git switch feature
    git merge
    git push origin --delete feature
    git branch -a
    git tag v1; git push origin v1
    git push --tags
    git commit --amend -m "Feature 2"
    git switch main
    git commit --amend -m "Salt again"
    git push
    git push --force-with-lease
    git clone https://github.com/ana/shop.git ../copy
    cd ../copy; git log --oneline -2
    git branch -a
    git remote show
    git switch -c new; git push -u origin HEAD
    git remote rename origin hub; git remote
    git push nowhere
    git push hub nothing
  `,
  'git graph': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    git commit -q --allow-empty -m "1"
    git commit -q --allow-empty -m "2"
    git branch x; git branch y; git branch z
    git commit -q --allow-empty -m "3 main"
    git switch -q x; git commit -q --allow-empty -m "4 x"
    git commit -q --allow-empty -m "5 x"
    git switch -q y; git commit -q --allow-empty -m "6 y"
    git log --oneline --graph --all
    git switch -q main; git merge -q x -m "7 merge x"
    git log --oneline --graph --all
    git switch -q z; git commit -q --allow-empty -m "8 z"
    git log --oneline --graph --all
    git merge -q y -m "9 merge y into z"
    git log --oneline --graph --all
    git switch -q main; git merge -q z -m "10 merge z"
    git log --oneline --graph --all
    git commit -q --allow-empty -m "11"
    git switch -q x; git commit -q --allow-empty -m "12 x"
    git switch -q main; git merge -q x -m "13 merge x again"
    git log --oneline --graph --all
    git log --graph --format='%h %d %s'
    git log --graph -3
    git log --oneline
    git log --oneline main..x
    git log --oneline x..main
    git log --oneline x...z
    git log --oneline main ^z
    git merge-base x z
  `,
  'git find': `
    mkdir shop; cd shop; git init -q
    git config --global user.name "Ana Reyes"
    git config --global user.email ana@mail.example
    printf 'Rice 48\\nSoap 20\\n' > p; git add .; git commit -qm "Start"
    echo "Egg 8" >> p; git commit -qam "Egg"
    git config --global user.name "Ben Santos"
    sed -i 's/Soap 20/Soap 21/' p; git commit -qam "Soap up"
    echo x > q; git add q; git commit -qm "Another file"
    git blame p
    git blame -L 2,2 p
    git log --oneline -- p
    git log --oneline q
    git log --author=Ben --oneline
    git log --grep=Egg --oneline
    git log --oneline -S'Egg'
    git shortlog -sn HEAD
    git log --reverse --oneline
    for i in 1 2 3 4 5 6 7 8; do echo $i >> n; git add n; git commit -qm "Step $i"; done
    git bisect start
    git bisect bad
    git bisect good HEAD~7
    git status
    git bisect good
    git bisect bad
    git bisect reset
    git log --oneline -2
    git log --name-only --oneline -2
    git log --oneline -- nothing
    git log nothing
    git config --global alias.lg "log --oneline --graph"
    git lg -2
    git diff HEAD~2 --stat
  `,
  'traps and links': `
    printf '#!/bin/bash\\nmkdir lock 2>/dev/null || exit 1\\ntrap "rmdir lock" EXIT\\necho working\\n[ "$1" = bad ] && exit 4\\necho done\\n' > job.sh
    chmod +x job.sh
    ./job.sh
    ls
    ./job.sh bad; echo $?
    ls
    mkdir lock
    ./job.sh; echo $?
    (trap 'echo bye' EXIT; echo hi)
    (trap 'echo bye' EXIT; exit 3); echo $?
    (trap 'echo bye' EXIT; trap - EXIT; echo hi)
    trap 'echo never' INT
    trap
    echo Rice > a.txt
    ln a.txt b.txt
    ln -s a.txt c.txt
    stat -c '%h %F' a.txt b.txt
    readlink c.txt
    rm a.txt
    cat b.txt c.txt
    stat -c %h b.txt
    truncate -s 2M big
    stat -c %s big
    ls -lh big | cut -d' ' -f5
    du -h big
    dd if=b.txt of=d.txt 2>/dev/null; cat d.txt
    mkdir team; chmod 2770 team; mkdir team/in; stat -c '%a %A' team/in
    chmod 3777 team; stat -c %A team
    chmod u=rwx,g=rx,o= team; stat -c %a team
    chmod 755 team; stat -c %a team
    chmod 00755 team; stat -c %a team
    chmod 4755 job.sh; stat -c %a job.sh
    chmod 755 job.sh; stat -c %a job.sh
    chmod u=rwx,g=rwxs,o=,+t team; stat -c %a team
    chmod g-s,o-t team; stat -c %a team
    chmod u+s job.sh; chmod u=rwx job.sh; stat -c %a job.sh
  `,
  columns: `
    printf 'name,owner,until,cost\\nweb1,ana,,6\\ngpu-try,,,92\\n' > machines.csv
    column -s, -t machines.csv
    column -t -s, machines.csv | tail -1
    printf 'a b\\nccc   d e\\n\\nlong one\\n' | column -t
    printf 'a:b:c\\n1:22:3\\n' | column -t -s: -o ' | '
    printf 'a b\\n1 2\\n' | column -t -N X,YY
    printf 'rice 48\\nbread 4\\n' | column -t -R 2
    printf '1\\n2\\n3\\n4\\n5\\n6\\n7\\n8\\n9\\n10\\n11\\n12\\n' | column -c 40
    column nothing.csv
    printf '' | column -t
  `,
  awk: `
    printf 'rice 45 12\\neggs 9 60\\nsalt 12 0\\nadobo 85.5 4\\n' > shop.txt
    printf 'name,city,age\\nAna,Cebu,19\\nBen,Davao,22\\nCarla,Cebu,20\\nDado,,31\\n' > a.csv
    printf '10.0.0.1 GET / 200\\n10.0.0.2 GET /a 404\\n10.0.0.1 POST /b 500\\n10.0.0.3 GET / 200\\n' > log.txt
    awk '{print $1}' shop.txt
    awk '{print $2, $1}' shop.txt
    awk '{print NF, $NF}' shop.txt
    awk '$2 > 10' shop.txt
    awk '$3 == 0 {print $1 " is gone"}' shop.txt
    awk '{s += $2 * $3} END {print s, s / NR}' shop.txt
    awk '{print NR ": " $0}' shop.txt
    awk -F, 'NR > 1 {n[$2]++} END {for (c in n) print n[c], c}' a.csv | sort
    awk -F, -v OFS=';' '{$1 = $1; print}' a.csv
    awk -F, '$3 >= 20 && NR > 1 {print $1}' a.csv
    awk 'BEGIN {print 1/3, 10/2, 2^10, 7%3, 1e6, 0.1+0.2}'
    awk 'BEGIN {printf "%5.2f|%-8s|%05d|%x|%g|%%\\n", 3.14159, "ab", 42, 255, 0.00001234}'
    awk '{c[$1]++} END {for (i in c) print c[i], i}' log.txt | sort -rn
    awk '{print length($1), substr($1, 2, 3), toupper($1)}' shop.txt
    awk '{gsub(/e/, "E"); print}' shop.txt
    awk '{n = gsub(/o/, "<&>"); print n, $0}' shop.txt
    awk 'BEGIN {n = split("a:b:c", x, ":"); print n, x[1], x[3]}'
    awk 'BEGIN {print index("kape", "p"), match("kape123", /[0-9]+/), RSTART, RLENGTH}'
    awk 'BEGIN {for (i = 1; i <= 3; i++) s = s i; print s; while (k < 2) print k++}'
    awk '{if ($2 > 40) print $1, "dear"; else print $1, "cheap"}' shop.txt
    awk '{print ($3 ? "there" : "gone")}' shop.txt
    awk '$1 ~ /^[re]/' shop.txt
    awk 'NR==2, NR==3' shop.txt
    awk '$3 == 0 {exit 3} {print}' shop.txt; echo $?
    awk -v min=20 '$2 > min {print $1}' shop.txt
    awk 'function f(n) {return n < 2 ? 1 : n * f(n - 1)} BEGIN {print f(5)}'
    awk 'max < $2 {max = $2; who = $1} END {print who, max}' shop.txt
    awk '!seen[$1]++' log.txt
    awk '{print $1 > ($2 > 20 ? "dear" : "cheap")}' shop.txt; cat dear cheap
    awk '{$5 = "x"; print}' shop.txt
    awk 'BEGIN {print (1 < 2), ("10" < "9"), (10 < 9)}'
    echo "10 9" | awk '{print ($1 < $2), ($1 > $2)}'
    awk '{a[NR] = $1} END {for (i = NR; i; i--) print a[i]}' shop.txt
    awk -F'[ /]' '{print $2}' log.txt
    echo "a b c" | awk '{print $2}'
  `,
  rsync: `
    mkdir -p site/img site/empty; echo one > site/index.html; echo two > site/menu.html; echo pic > site/img/a.svg; echo x > site/.hidden
    rsync -av site/ copy/
    rsync -av site/ copy/
    ls -A copy copy/img
    echo three >> site/menu.html; rm site/index.html; echo new > site/zz.txt
    rsync -avn --delete site/ copy/
    ls copy
    rsync -av site/ copy/
    ls copy
    rsync -av --delete site/ copy/
    ls copy
    rsync -a site other; ls other other/site
    rsync -av site other/
    rsync -r site/img/a.svg one.svg; cat one.svg
    rsync -av --exclude '*.svg' --exclude .hidden site/ less/
    find less | sort
    rsync -av --exclude=img site/ less2/
    mkdir -p days; rsync -a site/ days/mon/; echo four >> site/menu.html; rsync -av --link-dest=../mon site/ days/tue/
    stat -c '%h %n' days/mon/menu.html days/tue/menu.html days/mon/zz.txt days/tue/zz.txt
    cat days/mon/menu.html | wc -l; cat days/tue/menu.html | wc -l
    rsync -a nope/ copy/; echo $?
    rsync -v site/zz.txt copy/; rsync site copy; echo $?
    chmod 600 site/zz.txt; rsync -a site/ copy/; stat -c '%a' copy/zz.txt
    rm -r copy; rsync -a site/ copy; ls copy
    rsync -a --delete site/img/ copy/; ls -A copy
  `,
  'careful scripts': `
    printf '#!/usr/bin/env bash\\nset -euo pipefail\\necho start\\nfalse\\necho never\\n' > a.sh; bash a.sh; echo "code $?"
    printf '#!/usr/bin/env bash\\necho start\\nfalse\\necho goes on\\n' > b.sh; bash b.sh; echo "code $?"
    printf 'set -u\\necho "Hi $NAME"\\necho never\\n' > c.sh; bash c.sh; echo "code $?"
    printf 'set -u\\necho "Hi \${NAME:-nobody}"\\n' > c2.sh; bash c2.sh; NAME=Ana bash c2.sh
    printf 'set -e\\ncat nope.txt | sort\\necho after\\n' > d.sh; bash d.sh; echo "code $?"
    printf 'set -eo pipefail\\ncat nope.txt | sort\\necho after\\n' > d2.sh; bash d2.sh; echo "code $?"
    printf 'set -e\\nif grep -q x nope.txt 2>/dev/null; then echo yes; else echo no; fi\\nfalse || echo "it is fine"\\n! true\\necho end\\n' > e.sh; bash e.sh; echo "code $?"
    printf 'T=$(mktemp -d)\\ntrap "rm -rf $T; echo clean" EXIT\\ntouch "$T/a"\\nls "$T"\\nexit 3\\n' > f.sh; bash f.sh; echo "code $?"
    printf 'set -e\\ntrap '"'"'echo "line $LINENO failed" >&2'"'"' ERR\\necho a\\nls nope\\necho b\\n' > g.sh; bash g.sh; echo "code $?"
    printf 'die() {\\n  echo "error: $*" >&2\\n  exit 1\\n}\\n[ $# -eq 1 ] || die "usage: h.sh FOLDER"\\n[ -d "$1" ] || die "$1 is no folder"\\necho "good: $1"\\n' > h.sh; bash h.sh; echo $?; bash h.sh nope; echo $?; mkdir yes; bash h.sh yes; echo $?
    printf 'main() {\\n  local name=$1\\n  echo "in $name"\\n  return 4\\n}\\nmain x\\necho $?\\n' > i.sh; bash i.sh
    printf 'for f in *.sh; do\\n  [[ $f == [ab].sh ]] && continue\\n  printf "%%s\\\\n" "$f"\\ndone\\n' > j.sh; bash j.sh
    timeout 1 sleep 3; echo $?
    timeout 5 echo quick; echo $?
    flock -n x.lock echo alone; echo $?
    mkdir -p a/b && mkdir -p a/b && echo twice; mkdir a; echo $?
    ln -sfn a now; ln -sfn yes now; readlink now
    command -v ls >/dev/null && echo there; command -v nope >/dev/null || echo "not there"
    printf 'set -euo pipefail\\nn=0\\nfor i in 1 2 3; do\\n  n=$((n + i))\\ndone\\necho "$n"\\nwhile read -r a b; do echo "$b $a"; done < pairs.txt\\n' > k.sh; printf 'x 1\\ny 2\\n' > pairs.txt; bash k.sh
    printf 'case "\${1:-}" in\\n  start|up) echo go ;;\\n  stop) echo halt ;;\\n  *) echo "usage: $0 start|stop"; exit 2 ;;\\nesac\\n' > l.sh; bash l.sh up; bash l.sh; echo $?
    printf 'log() { printf "[%%s] %%s\\\\n" "x" "$*"; }\\nlog one two\\nif ! cp nope there 2>/dev/null; then log "no copy"; fi\\nreadonly A=1\\necho $A\\n' > m.sh; bash m.sh
    printf 'set -e\\nf() { false; echo "in f"; }\\nif f; then echo yes; fi\\nf\\necho never\\n' > n.sh; bash n.sh; echo $?
    printf 'a=1\\n(a=2; echo $a)\\necho $a\\ncd / && pwd\\n' > o.sh; bash o.sh; [ "$PWD" = "$HOME" ] && echo same
  `,
  'packed texts': `
    printf 'one\\ntwo\\n' | gzip > a.gz; zcat a.gz; gunzip -c a.gz | wc -l; file -b a.gz; gzip -t a.gz && echo good
    printf 'x\\n' > b.txt; gzip -c b.txt > c.gz; ls; gunzip c.gz; cat c; gzip -k b.txt; zcat b.txt.gz; zgrep x b.txt.gz; zgrep nope b.txt.gz; echo $?
    printf 'no\\n' > d.gz; gzip -t d.gz; echo $?; zcat d.gz; echo $?; gunzip d.gz; echo $?
    printf 'a 1\\nb 2\\n' | gzip | gunzip | tail -1; seq 400 | gzip > long.gz; head -c 200 long.gz > e.gz; gzip -t e.gz; echo $?
  `,
  'texts and conditions': `
    printf 'cat <<EOF\\nHi $USERNAME, 1+1 is $((1+1))\\n  two "quotes" and a \\\\$dollar\\nEOF\\necho after\\n' > a.sh; USERNAME=ana bash a.sh
    printf 'cat > out.txt <<"EOF"\\nHi $USER, \`date\`\\n\\\\tab\\nEOF\\ncat out.txt\\nsort <<END | head -1\\nb\\na\\nEND\\n' > b.sh; bash b.sh
    printf 'if true; then\\n\\tcat <<-EOF\\n\\tone\\n\\t  two\\n\\tEOF\\nfi\\n' > c.sh; bash c.sh
    x="a b"; [[ $x == "a b" ]] && echo same; [[ $x == a* ]] && echo starts; [[ $x == "a*" ]] || echo "a star in quotes"; [[ $x != b* ]] && echo no
    [[ -z $nothing && -n $x ]] && echo both; [[ -z $x || $x ]] && echo one; [[ ! -e nope ]] && echo free; [[ ( 1 -eq 1 ) && 2 -gt 1 ]] && echo num
    [[ 2026-06-01 =~ ^([0-9]{4})-([0-9]{2})-([0-9]{2})$ ]] && echo "\${BASH_REMATCH[1]} \${BASH_REMATCH[2]}"; [[ abc =~ ^(a|b)+$ ]] || echo not; [[ "a.c" =~ a\\.c ]] && echo dot
    n=5; ((n > 3)) && echo big; ((n++)); echo $n; ((n += 4)); echo $n; ((n = n / 3, n--)); echo $n; echo $((n * 2 + 1)) $((2 ** 8)) $((n > 1 ? 7 : 8)); ((0)); echo $?
    for ((i = 0; i < 3; i++)); do echo "i=$i"; done; for ((i=10; i>7; i-=2)); do echo $i; done
    a=(one "two words" three); echo "\${a[0]} \${#a[@]} \${a[-1]}"; for x in "\${a[@]}"; do echo "<$x>"; done; a+=(four); echo "\${a[@]:1:2}" "\${!a[@]}"; a[1]=2; echo "\${a[*]}" 
    args=(-l -a); echo "\${args[@]}"; empty=(); echo "[\${empty[@]}]" \${#empty[@]}; echo \${a[1]} \${#a[1]}
    s=hello; s+=" you"; echo "$s"; echo "\${s:0:4}" "\${s: -3}" "\${s/l/L}" "\${s//l/L}" "\${s^}" "\${s^^}" "\${#s}" 
    printf 'b\\na\\n' > 1.txt; printf 'a\\nc\\n' > 2.txt; diff <(sort 1.txt) <(sort 2.txt); comm -12 <(sort 1.txt) 2.txt; while read -r l; do echo "got $l"; done < <(cat 1.txt)
    IFS=, read -r p q r <<< "x,y,z w"; echo "$q|$r"; IFS=:; line=a:b::c; for f in $line; do echo "[$f]"; done; unset IFS
    mapfile -t rows < 1.txt; echo "\${#rows[@]} \${rows[1]}"; readarray -t rows <<< "k"; echo "\${rows[0]}" 
    printf 'f() {\\n  local x=inner y\\n  y=3\\n  g\\n  echo "$x"\\n}\\ng() { echo "g sees $x"; z=5; }\\nx=outer\\nf\\necho "$x [$y] $z"\\n' > d.sh; bash d.sh
    printf 'f() {\\n  declare -r A=1\\n  A=2\\n  echo "still $A"\\n}\\nf\\nreadonly B=1\\nB=2\\necho "B is $B"\\n' > e.sh; bash e.sh
    printf 'set -x\\nx="a b"\\necho "$x" c\\ny=$(echo hi)\\nif [[ $y == hi ]]; then ls nope; fi\\nfor i in 1 2; do :; done\\n' > f.sh; bash f.sh; bash -x d.sh 2>&1 | head -3
    printf 'echo one\\nif true; then\\n  echo two\\necho three\\n' > g.sh; bash g.sh; echo $?; bash -n g.sh; echo $?; bash -n f.sh; echo $?
    printf 'echo one\\necho two )\\necho three\\n' > h.sh; bash h.sh; echo $?
    printf 'echo one\\necho "two\\necho three\\n' > i.sh; bash i.sh; echo $?
    printf 'exec > log.txt 2>&1\\necho in the log\\nls nope\\n' > j.sh; bash j.sh; echo "---"; cat log.txt
    false | true; echo "\${PIPESTATUS[0]} \${PIPESTATUS[1]}"; false | true; echo $?; set -o pipefail; false | true; echo $?; set +o pipefail
    echo x | while read -r a; do exit 7; done; echo "goes on $?"; (exit 4); echo $?; { echo a; echo b; } > both.txt; cat both.txt
    printf 'while getopts "ab:" o; do\\n  case $o in\\n    a) echo "a" ;;\\n    b) echo "b is $OPTARG" ;;\\n    *) exit 2 ;;\\n  esac\\ndone\\nshift $((OPTIND - 1))\\necho "rest: $*"\\n' > k.sh; bash k.sh -a -b 5 x y
    t=$'one\\ttwo\\nthree'; echo "$t"; echo 'it'"'"'s'; echo "a  b" | { read -r l; echo "$l"; }; printf '%s\\n' "$(printf 'x\\n\\n')" y
    printf 'usage() {\\n  cat <<EOF\\nusage: $0 [-n] FOLDER\\nEOF\\n}\\nusage\\n' > l.sh; bash l.sh; v=\${HOME:?no home}; printf 'echo \${nope:?is missing}\\necho never\\n' > m.sh; bash m.sh; echo $?
    function hey { echo "hey $1"; }; hey you; x=5; f() { x=6; }; f; echo $x; (x=7); echo $x; echo "$((x == 6))" 
    echo {a,b}.txt file{1..3}; echo "$(( $(echo 5) + \${x} ))"; echo "today: $(date -d 2026-06-01 +%F)"; echo "\${x:-none} \${nix:-none} \${nix-none}" 
    i=0; until ((i >= 2)); do i=$((i + 1)); echo $i; done; while :; do echo once; break; done; for i in 1 2 3; do [ $i = 2 ] && continue; echo $i; done
  `,
  'copies and second names': `
    mkdir -p a/in; echo 1 > a/one; echo 2 > a/in/two; cp -al a b; cp -a a c; stat -c '%h %n' a/one b/one c/one a/in/two; echo 1b >> a/one; cat b/one c/one
    diff -r a b; echo $?; diff -r a c; echo $?; diff -rq a c; echo $?; echo x > c/new; rm c/in/two; diff -r a c; echo $?; diff a c; echo $?; diff -u a/one c/one | tail -3
    cp -l a/one a/again; stat -c %h a/one; cp -l a/one a/again; echo $?; rm a/one; cat a/again; stat -c %h a/again
    rm -r a b c; mkdir a; echo 1 > a/one; echo 2 > a/two; rsync -a a/ d1/; rsync -a --link-dest=../d1 a/ d2/; stat -c '%h %n' d1/one d2/one; echo 3 >> a/two; rsync -a --link-dest=../d2 a/ d3/; stat -c '%h %n' d1/one d1/two d3/one d3/two; diff -r d2 d3
  `,
  'an empty room': `
    sh -c 'nope'; echo $?; bash -c 'nope'; echo $?; sh -c 'echo hi; nope x'; X=5; export X; env -i sh -c 'echo "[$X]"'; env -i A=1 B=2 sh -c 'echo $A$B'
    env -i PATH=/usr/bin:/bin sh -c 'echo $PATH; ls /nope'; echo $?; env -i A=1 env
  `,
  'empty names': `
    [ -d "" ] && echo yes || echo no; [[ -e "" ]] && echo yes || echo no; x=; [[ -f $x ]] && echo yes || echo no; test -d ''; echo $?
    ls ""; echo $?; cp "" x; echo $?; rm ""; echo $?; mkdir ""; echo $?; cd ""; echo $?; pwd
    echo a > a.txt; cat a.txt ""; echo $?; touch ""; echo $?; echo b > ""; echo $?; mv "" b; echo $?; wc -l ""; echo $?
  `,
  'checked before use': `
    printf '#!/usr/bin/env bash\\nFOLDER=$1\\ncd /srv/backup\\ncp $FOLDER/* .\\nif [ $? -ne 0 ]; then\\n  echo "Copy failed"\\nfi\\n' > a.sh; shellcheck -f gcc a.sh; echo $?
    printf '#!/usr/bin/env bash\\nset -euo pipefail\\nsrc=\${1:?folder}\\ncd "$src"\\nday=\`date +%%F\`\\ntar -czf "/tmp/$day.tar.gz" .\\n' > b.sh; shellcheck -f gcc b.sh
    printf 'echo hi $1\\n' > c.sh; shellcheck -f gcc c.sh; printf '#!/bin/bash\\necho "hi $1"\\n' > d.sh; shellcheck d.sh; echo $?
    printf '#!/bin/bash\\ndir=/tmp/x\\nrm -rf "$dir/"*\\nrm -rf "$dir"/old\\nrm -rf "\${dir:?}/"*\\nunused=1\\nread name\\necho "$name" $y\\nls $@\\n' > e.sh; shellcheck -f gcc e.sh
    printf '#!/bin/bash\\nf() { local a=$(date); echo "$a"; }\\nf\\nmkdir -p $(dirname "$1")\\n[ -f $1 ] && echo yes\\n[[ -f $1 ]] && echo yes\\ncd /x || exit 1\\n' > f.sh; shellcheck -f gcc f.sh
  `,
};
