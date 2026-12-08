# 운영 배포 (Vercel)

관리자 웹은 Vercel 프로젝트 `tail-client`(`https://tail-client.vercel.app`)로 배포한다. GitHub 저장소와 연결돼 있어 push하면 Vercel이 직접 빌드·배포한다. GitHub Actions(`ci.yml`)는 검사만 하고 배포에는 관여하지 않는다.

## 브랜치별 배포

| 브랜치                       | 배포                                                     |
| ---------------------------- | -------------------------------------------------------- |
| `main`                       | Production. `https://tail-client.vercel.app`에 바로 반영 |
| 그 외 (`develop`, PR 브랜치) | Preview. 배포마다 별도 주소가 생기고 PR에 댓글로 달린다  |

운영에 내보내려면 `develop`을 `main`으로 PR해서 머지한다.

## 환경 변수

Vercel 대시보드 → 프로젝트 → Settings → Environment Variables. Production과 Preview에 각각 넣는다.

| 이름                           | 값                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `API_PROXY_URL`                | API 서버 주소. `/api/v1` 앞까지, 끝에 `/` 없이. 예: `https://tail-api.https.gsmsv.site` |
| `NEXT_PUBLIC_API_URL`          | `/api/v1`                                                                               |
| `NEXT_PUBLIC_KAKAO_CLIENT_ID`  | 카카오 REST API 키 (서버 `KAKAO_CLIENT_ID`와 같은 값)                                   |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | 구글 OAuth 클라이언트 ID (서버 `GOOGLE_CLIENT_ID`와 같은 값)                            |

- 웹과 API가 다른 사이트라 리프레시 토큰 쿠키(`SameSite=Lax`)가 가지 않는다. 그래서 브라우저는 같은 주소의 `/api/v1`로 요청하고, `next.config.ts`의 rewrites가 `API_PROXY_URL`로 넘긴다 (#62). 운영 도메인이 생기면 되돌린다 (#61).
- 환경 변수는 배포할 때 들어간다(`NEXT_PUBLIC_*`는 코드에, `API_PROXY_URL`은 rewrites에). 값을 바꾸면 Deployments에서 Redeploy해야 반영된다.
- 서버 `.env`의 `CORS_ALLOWED_ORIGINS`에 `https://tail-client.vercel.app`이 있어야 한다. rewrite 뒤에도 브라우저의 Origin 헤더가 그대로 간다.
- 카카오 디벨로퍼스와 구글 클라우드 콘솔의 Redirect URI에 `https://tail-client.vercel.app/login`을 등록한다.
- Preview 주소는 CORS와 Redirect URI에 등록돼 있지 않아 API 호출과 소셜 로그인이 되지 않는다. Preview는 화면 확인용으로만 쓴다.

## 확인·롤백

- 배포 상태와 빌드 로그: Vercel 대시보드 → Deployments.
- 이전 버전으로 되돌리기: Deployments에서 바로 이전 Production 배포의 `⋯` → **Instant Rollback**. 다시 빌드하지 않고 바로 바뀐다. Hobby 플랜이라 바로 이전 배포로만 되돌릴 수 있다. 더 이전 버전이 필요하면 그 커밋을 되돌리는 PR을 `main`에 머지한다.
- 롤백한 뒤에는 `main`에 새로 머지해도 Production에 자동 반영되지 않는다. 문제를 고친 뒤 **Undo Rollback**이나 새 배포의 **Promote**로 되돌린다.
