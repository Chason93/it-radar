# IT 레이더

해커톤·개발 행사·바운티를 하루 4번 모아 등급과 마감순으로 보여 주는 추천 리스트입니다.

- 맥미니에서 도는 IT 행사 탐지기가 Dev-Event, 위비티, Devpost, Devfolio, GitHub, Bugcrowd 여섯 곳을 0·6·12·18시에 확인합니다.
- 온라인이거나 서울·경기·인천 행사만 남기고, 출처·주최·상금·마감까지 남은 날로 S·A·B·C 등급을 매깁니다.
- 개인으로 참가할 수 있는지는 행사 페이지 문구로 추정합니다(사람이 대조해 본 적은 없습니다).
- 확인할 때마다 열린 항목을 `data/events.json`으로 올리고, main에 올라가면 GitHub Pages로 다시 배포됩니다.

## 실행
- 로컬 확인: `python3 -m http.server` 후 http://localhost:8000
- 빌드·검사: `node scripts/build.cjs && node scripts/verify.cjs`

## data/events.json 형식
```json
{
  "updated_at": "2026-12-21T12:00:00+09:00",
  "items": [
    {
      "id": "탐지기 중복 방지 ID",
      "title": "행사 이름",
      "source": "Devpost",
      "kind": "hackathon",
      "grade": "S",
      "participation": "개인 가능",
      "deadline": "2027-01-15",
      "location": "온라인",
      "prize": "1,000만 원",
      "url": "https://...",
      "first_seen": "2026-12-20T18:00:00+09:00"
    }
  ]
}
```
- `kind`: `hackathon` | `event` | `bounty`, `grade`: `S` | `A` | `B` | `C`
- `participation`: `개인 가능` | `팀 필수` | `팀 권장` | `확인 필요`
- `deadline`: 한국 날짜 `YYYY-MM-DD` 또는 `null`, `prize`: 문자열 또는 `null`, `url`: http(s)만
