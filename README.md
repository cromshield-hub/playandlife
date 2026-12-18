# Play & Life

각 게임의 코드와 연출을 관리하는 프로토타입 저장소입니다. 캐릭터, 배경, 소품, 동작의 원본은 비공개 [resources](https://github.com/cromshield-hub/resources)에 둡니다. 각 게임은 `assets.json`에서 사용할 커밋과 에셋 ID, 동작을 고릅니다. 같은 캐릭터를 여러 게임에서 써도 각 게임의 업데이트 시점을 따로 정할 수 있습니다.

## 게임 설정집

1. [바보를 위한 마술사](games/magician-for-fools/) · 고려대학교 이공대 2층 강의실에서 장미 신사의 마술로 펼쳐지는 토익 퀴즈

## 연동 예시

[안암동의 장미 신사](examples/stage-check)는 옥탑 배경과 캐릭터를 불러와 손 인사와 윙크를 재생합니다. 게임과 구분한 검수용 예시입니다.

Node.js 22.16 이상과 Git이 필요합니다. 두 저장소를 같은 상위 폴더에 두고 `playandlife`에서 실행하세요. 다른 경로를 쓴다면 환경 변수 `RESOURCES_DIR`에 신뢰하는 resources 체크아웃의 절대 경로를 지정하세요. 빌드 과정에서 해당 저장소의 코드를 실행합니다.

```sh
npm ci
npm test
npm start
```

[로컬 미리보기](http://127.0.0.1:5275)에서 확인하세요. 비공개 저장소에 접근할 수 없으면 매니페스트 검증 테스트까지만 실행할 수 있습니다.

## 게임별 구성과 배포

1. `examples/stage-check`를 참고해 `games/<game-id>/`에 `index.html`, `main.js`, `assets.json`을 만듭니다.
2. `revision`에 검수한 resources 커밋의 전체 SHA를 기록합니다. 해당 커밋이 로컬에 없으면 resources에서 `git fetch origin`을 실행합니다.
3. `main.js`에서 `import { load } from 'game-assets'`로 가져온 후 `await load(id)`로 선언한 에셋의 새 인스턴스를 만듭니다. 배경과 캐릭터 모두 `root`를 장면에 추가합니다. GLB 캐릭터의 `animations`에는 선택한 동작만 들어갑니다.

```sh
npm start -- games/my-game
npm run build -- games/my-game
```

기본 빌드는 지정한 커밋을 읽고 작업 중인 원본을 그대로 유지합니다. 미커밋 수정은 `npm start -- examples/stage-check --local`로 별도 검수합니다. 이 결과는 `.preview/`에만 생성됩니다.

배포할 때는 `dist/games/my-game/`만 정적 웹 서버에 올리면 됩니다. 실행 중 GitHub 접속이나 별도의 인증은 필요 없습니다. 배포본에는 추출할 수 있는 GLB와 공통 배경 생성 코드 등이 포함되므로 공개 범위를 검토하세요. 빌드 결과와 원본은 이 저장소에 커밋하지 않습니다.
