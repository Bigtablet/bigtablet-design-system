---
name: release
description: "@bigtablet/design-system 릴리즈 - 버전 등급 판단, develop 에 `deploy: X.Y.Z` 커밋(package.json · CHANGELOG), develop→main 릴리즈 PR, merge commit 확인, 태그 푸시, npm · GitHub Release 확인. \"릴리즈\", \"배포\", \"버전 올려\", \"태그 달아\", \"main 에 올려\" 같은 요청에 쓴다."
---

# 릴리즈

규칙의 원본은 AGENTS.md `### Release & Changelog` 다 (버전 등급 · `(렌더 변경)` · CHANGELOG 양식).
이 스킬은 순서와 명령만 담는다. 둘이 다르면 AGENTS.md 가 맞다.

**흐름**: develop 에 `deploy: X.Y.Z` 커밋 하나 → develop→main PR 하나(`merge: release`) → CI 통과 →
notiiv 사전 적용 통과 → merge commit 머지 → main 에 태그 → `release.yml` 이 npm publish + GitHub Release.
`release/X.Y.Z` 브랜치 · `deploy/` PR 은 만들지 않는다.

## 0. 시작 전

- **미결 항목을 먼저 꺼낸다.** 보류한 것 · 설계 판단이 남은 것 · 리뷰가 남긴 후속 항목이 있으면 이 단계에서
  사용자에게 알리고 이번 릴리즈에 넣을지 묻는다. 태그를 푸시한 뒤에는 꺼내지 않는다.
- 열린 릴리즈 PR 이 이미 있는지: `gh pr list --base main --head develop --state open`. 있으면 새로 만들지 않는다 -
  head 가 develop 이라 2번의 deploy 커밋이 그 PR 에 실린다. 그 PR 을 이어 쓸지(제목 · 본문 갱신) 사용자에게 확인한다
- main 에 develop 에 없는 내용이 없는지 - 출력이 비어야 한다. 있으면 먼저 `merge: main` 동기화 PR(head `main` → base `develop`)
  ```bash
  git fetch -q && git log --oneline --no-merges origin/develop..origin/main
  ```

## 1. 담길 변경 보기 · 등급 정하기

```bash
git log --oneline --no-merges origin/main..origin/develop
git diff --stat origin/main origin/develop
```

- 등급 · `(렌더 변경)` · 묶음 규칙은 AGENTS.md `### Release & Changelog` 1번을 따른다 - 여기 옮겨 적지 않는다
- 문서 · 사이트 · `.claude` 만 바뀌어도 npm README 가 바뀌면 patch 로 낸다
- 등급이 애매하면(prop 제거인데 minor 로 갈지 등) 근거를 들어 사용자에게 묻는다

## 2. develop 에 `deploy: X.Y.Z` 커밋

바꾸는 파일은 `package.json` `version` 과 `CHANGELOG.md` 둘뿐이다. 커버리지 수치는 손대지 않는다 (3번 CI 가 갱신).

CHANGELOG 는 머리말 바로 아래, 기존 첫 버전 섹션 위에 넣는다. 날짜는 오늘.

```text
## [X.Y.Z](https://github.com/Bigtablet/bigtablet-design-system/releases/tag/vX.Y.Z) - YYYY-MM-DD
- 소비자가 알아야 할 변경 한 줄씩 (커밋 나열 · 이슈 링크 · Co-Authored-By 금지)
- (렌더 변경) 화면이 바뀌는 항목
```

이 섹션이 그대로 GitHub Release 노트가 된다 (`release.yml` 이 잘라 쓴다) - 한국어로, 소비자 관점으로 쓴다.
저장소 문서 링크는 `https://github.com/Bigtablet/bigtablet-design-system/blob/main/docs/...` 절대 URL 로 쓴다 -
Release 본문에서는 `docs/X.md` 같은 상대 링크가 깨진다.
내부 전용 변경(CI · `.claude` · 테스트)은 소비자에게 영향이 없으면 빼거나 한 줄로 묶는다.

```bash
git checkout develop && git fetch -q && git merge -q --ff-only origin/develop
# package.json version · CHANGELOG.md 수정 후
git add package.json CHANGELOG.md
git commit -m "deploy: X.Y.Z" -m "Co-Authored-By: ..."
```

push 는 커밋과 **따로** 실행한다. 작업자 PC 에 Claude Code 차단 훅이 있으면 명령 문자열을 보므로, 미커밋 상태의 rebase 나 같은 명령 안의
`gh api -f` 가 있으면 막힌다(그 훅은 이 저장소에 들어 있지 않다).

```bash
git fetch -q && git rebase -q origin/develop
git push -q origin develop
```

## 3. 릴리즈 PR

```bash
gh pr create --base main --head develop --title "merge: release" --label Deploy --assignee @me --body-file <파일>
```

본문은 PR 규칙 네 섹션(`## 작업 개요` · `## 작업한 내용` · `## 검증` · `## 전달할 추가 이슈`).
`## 작업 개요` 에 버전과 이번에 담긴 이슈 번호를 나열한다 (기록용 - 이슈는 각 PR 머지 때 이미 닫혀 있다).
prop 제거를 minor 로 내는 경우 사내 저장소 사용처 grep 결과를 `## 검증` 에 적는다.

- PR 이 열리면 `coverage-docs.yml` 이 `docs: refresh coverage figures` 커밋을 develop 에 올린다 - 그대로 PR 에 실린다.
  (수치가 같으면 커밋하지 않는다). 그 워크플로가 끝난 뒤 `git fetch -q && git merge -q --ff-only origin/develop` 로
  로컬 develop 을 맞춘다 - fetch 없이는 `origin/develop` 이 예전 그대로다
- 리뷰에서 고칠 게 나오면 develop 에 커밋하면 PR 에 따라온다

## 4. notiiv 사전 적용 - 머지 전

배포할 그 빌드를 notiiv 에 먼저 설치해 lint · 테스트 · 빌드를 돌린다. **DS 결함이 나오면 머지하지 않는다** -
develop 에서 고치면 릴리즈 PR 에 따라오고, 고친 뒤 이 단계를 다시 돈다.

DS 테스트는 DS 안에서만 검사해서, 앱이 가져다 쓸 때만 드러나는 결함을 원리상 못 잡는다. 5.7.0 은 배포한 뒤
notiiv 에 적용하다가 `token` 을 쓰는 모든 스타일시트에 keyframes 가 찍히는 것을 찾았고(#1304), 패치 배포가
하나 더 필요해졌다. 머지 전이면 develop 커밋 하나로 끝난다.

DS 저장소 루트에서 **한 번의 셸로 이어서** 실행한다 - `P` · `W` 는 셸 변수라 명령을 나눠 돌리면 정리 때 비어 있다.
마지막 줄의 종료 코드가 검사 결과다(정리가 성공해도 검사 실패를 0 으로 덮지 않는다).

```bash
# DS - 3번 PR 의 head 와 같은 커밋인지, 커밋 안 한 파일이 없는지 먼저 본다. 미커밋 · 미추적 파일이 있으면
# `pnpm build` 가 그것까지 묶어, 검사한 패키지와 태그에서 다시 빌드할 패키지가 달라진다
DS="$PWD"
git fetch -q && git checkout develop && git merge -q --ff-only origin/develop &&
[ -z "$(git status --porcelain)" ] &&
CHECKED="$(git rev-parse HEAD)" && [ "$CHECKED" = "$(gh pr view <N> --json headRefOid --jq .headRefOid)" ] &&
P="$(mktemp -d)" && pnpm build && pnpm pack --pack-destination "$P" &&   # $P/bigtablet-design-system-X.Y.Z.tgz
echo "검사할 커밋: $CHECKED" &&

# notiiv - DS 옆 폴더(../bigtablet-notiiv-monorepo-web)에 그 저장소가 클론돼 있어야 한다. CI 에는 이 단계가 없다.
# 작업 중인 체크아웃을 건드리지 않게 임시 워크트리에서. fetch 가 실패하면 예전 origin/develop 으로
# 검사하게 되므로 거기서 멈춘다
cd ../bigtablet-notiiv-monorepo-web && git fetch -q &&
W="$(mktemp -d)/notiiv" && git worktree add -q --detach "$W" origin/develop &&
(
  cd "$W" &&
  # `-i.bak` 은 GNU · BSD sed 둘 다 받는다(`-i ''` 는 macOS 전용 - Linux 에서는 치환 없이 지나간다)
  sed -i.bak "s|\"@bigtablet/design-system\": \"[^\"]*\"|\"@bigtablet/design-system\": \"file:$P/bigtablet-design-system-X.Y.Z.tgz\"|g" pnpm-workspace.yaml &&
  # catalog 두 줄이 모두 바뀌지 않았으면 멈춘다 - 그대로 두면 레지스트리의 예전 DS 로 통과하는 거짓 양성이 된다
  [ "$(grep -c '"@bigtablet/design-system": "file:' pnpm-workspace.yaml)" -eq 2 ] &&
  pnpm install --no-frozen-lockfile &&
  # 셋은 따로 돌린다 - `&&` 로 묶으면 lint 실패(의도한 변경일 수 있다) 뒤의 테스트 · 빌드 결함을 못 본다
  { pnpm -s lint:all; l=$?; pnpm test; t=$?; pnpm build; b=$?
    echo "lint=$l test=$t build=$b"; [ $l -eq 0 ] && [ $t -eq 0 ] && [ $b -eq 0 ]; }
)
rc=$?
echo "검사 워크트리: $W"

# 정리 - 성공 · 실패와 무관하게. 워크트리의 변경은 버린다(커밋 · 푸시하지 않는다). 다음 단계는 DS 저장소에서
[ -n "$W" ] && git -C "$DS/../bigtablet-notiiv-monorepo-web" worktree remove --force "$W"
[ -n "$P" ] && rm -rf "$P"
cd "$DS"; echo "사전 적용 exit=$rc"; [ "$rc" -eq 0 ]
```

- **`$CHECKED` 를 적어 두고 5번 머지에 그대로 넣는다.** 검사 뒤 develop 에 커밋이 더 올라오면 머지가 거부되고,
  그때는 이 단계를 다시 돈다 - 검사하지 않은 커밋이 배포되는 것을 막는다
- 2026-12-08 5.7.0 으로 한 번 돌렸을 때 lint 9초 · 테스트 7초 · 빌드 42초. turbo 캐시는 DS 를 쓰는 패키지
  (앱 4개 · `ui` · `layouts`)만 무효화해서 다시 돌고, 나머지는 캐시로 끝난다 - 정상이다
- tsc 는 앱 `build`(next build)가 함께 돈다. DS 가 이름을 바꾸거나 지운 것은 여기서 걸린다
- CHANGELOG 에 `(렌더 변경)` 줄이 있으면 그 컴포넌트를 쓰는 notiiv 화면을 더미 dev 서버로 한 번 본다 -
  테스트는 색 · 크기가 바뀐 것을 실패로 보지 않는다. 정리가 워크트리를 지우므로 **정리 세 줄을 빼고** 블록을 돌린 뒤,
  찍힌 `검사 워크트리` 에서 dev 서버로 보고, 같은 셸에서 정리 세 줄을 실행한다
- 실패하면 `lint= test= build=` 줄로 어느 검사인지 보고 각각 가른다
- 실패하면 원인이 DS 결함인지, 의도한 변경에 notiiv 가 맞춰야 하는 것인지 가른다. 후자(이름 변경 · 제거로 앱
  코드를 고칠 곳)는 머지를 막지 않는다 - 고칠 곳을 notiiv 적용 작업에 옮겨 적어 둔다

## 5. 머지 - CI · 사전 적용 통과 뒤

approve 는 기다리지 않는다. 사용자가 릴리즈를 지시했으면 CI 가 모두 통과한 뒤 Claude 가 머지한다 (2026-11-26 사용자 결정).
릴리즈 자체는 사용자가 지시했을 때만 시작한다.

```bash
# 검사 뒤 main 에 hotfix 가 들어왔으면 검사하지 않은 내용이 머지 결과에 섞인다 - 비어 있지 않으면 머지하지 않고
# `merge: main` 동기화 PR 로 develop 에 넣은 뒤 4번부터 다시
git fetch -q && [ -z "$(git log --oneline --no-merges origin/develop..origin/main)" ] &&
gh pr merge <N> --merge --match-head-commit <4번의 $CHECKED>   # head 가 그 뒤에 바뀌었으면 GitHub 가 거부한다 - 4번부터 다시
```

- squash · rebase 금지. GitHub UI 로 머지하면 버튼이 "Create a merge commit" 인지 본다 (rebase merging 은 설정상 켜져 있다)
- `--delete-branch` 를 붙이지 않는다 - head 가 develop 이다
- 머지 뒤 확인 - 출력이 비어야 한다 (rebase 로 머지됐으면 develop 커밋이 새 SHA 로 잡힌다):
  ```bash
  git fetch -q && git log --oneline --no-merges origin/develop..origin/main
  ```

## 6. 태그

main 을 체크아웃하지 않고 `origin/main` 머지 커밋에 바로 단다.

```bash
git fetch -q
git show -s --format='%h %s' origin/main   # merge: release 인지
git show origin/main:package.json | grep '"version"'   # X.Y.Z 인지
git tag -a vX.Y.Z -m "vX.Y.Z" origin/main
git push origin vX.Y.Z
```

## 7. 배포 확인 · 보고

```bash
gh run list --workflow release.yml --limit 1      # 끝날 때까지 - completed success
npm view @bigtablet/design-system version         # X.Y.Z
gh release view vX.Y.Z --json name,body --jq '.name, .body'
```

- 릴리즈 노트 머리가 `## Design System of Bigtablet, Inc.` + `#### 주요 업데이트` 이고 CHANGELOG 섹션과 같은지
- README 가 바뀐 릴리즈면 npm 페이지에서 이미지가 뜨는지 (README 이미지는 `main` 절대 URL)

**보고에는 검증 결과와 이번 릴리즈로 닫힌 이슈만 쓴다.** 남은 후속 항목 · 열린 이슈 · 다음 작업 제안은 넣지 않는다 -
그런 건 0번에서 꺼냈어야 한다.

hotfix 로 main 에 직접 넣은 변경이 있었다면 배포 직후 head `main` → base `develop` PR(`merge: main`)로 되돌려 넣는다.
