# Саммари сессии — MusicCrawd / Design OS (2026-08-07)

Этот файл — саммари контекста для продолжения работы в новой сессии. Ничего из этого не закоммичено в git (все изменения — на диске, untracked/modified).

## Проект
**MusicCrawd** — планируется в Design OS (`C:\Design-os`). Продукт: голосование за музыку в публичных заведениях (залы, кафе, лаунджи). Roadmap-секции: Platform Admin, Client Panel, Voting App, Playlist Engine.

Design-токены продукта: primary=`red`, secondary=`zinc`, neutral=`stone`; heading=Playfair Display, body=Inter, mono=IBM Plex Mono. Палитра строго монохром+red — см. `product/design-system/style-notes.md` (red используется точечно, никогда как заливка; никаких других цветов, в т.ч. зелёного для "success").

## Что было сделано в этой сессии

### 1. Multi-shell поддержка в самом Design OS (инженерная работа)
Обнаружено, что у продукта не один shell, а фактически три разные аудитории: super-admin (Platform Admin), venue-owner (Client Panel), анонимный посетитель (Voting App, без shell). Playlist Engine — бэкенд-движок, без своего UI-shell.

Пользователь выбрал: **два shell'а** (Platform Admin + Client Panel) и **полную multi-shell поддержку** на уровне инструмента Design OS (не просто два дизайна вручную).

Внесены изменения в приложение Design OS, чтобы поддерживать N именованных shell'ов:
- `src/types/product.ts` — `ShellInfo` получил `id`/`name`; `ProductData.shell` → `ProductData.shells[]`
- `src/lib/shell-loader.ts` — переписан на работу с `product/shell/*/spec.md` и `src/shell/*/components/*.tsx` (по shellId)
- `src/lib/product-loader.ts`, `src/lib/router.tsx` (маршруты `/shell/:shellId/design`), `src/components/ShellDesignPage.tsx`, `src/components/DesignPage.tsx` (карточка на каждый shell)
- `src/lib/section-loader.ts` + `src/types/section.ts` — поле секции `useShell: boolean` заменено на `shellId: string | null` (парсится из `shell: <id>|false` в spec.md секции)
- `src/components/ScreenDesignPage.tsx`, `src/components/SpecCard.tsx`, `src/components/PhaseNav.tsx`, `src/components/PhaseWarningBanner.tsx`, `src/components/ExportPage.tsx` — обновлены под `shells[]`
- Документация команд обновлена под multi-shell: `.claude/commands/design-os/shape-section.md`, `design-screen.md`, `export-product.md` (последний — самый объёмный, экспорт теперь генерирует по одной shell-milestone на каждый shell)

Существующий Client Panel shell перенесён: `product/shell/client-panel/spec.md`, `src/shell/client-panel/components/*`, `src/shell/client-panel/ShellPreview.tsx`.

Создан новый **Platform Admin shell**: `product/shell/platform-admin/spec.md`, `src/shell/platform-admin/components/{AppShell,MainNav,UserMenu,index.ts}.tsx`, `src/shell/platform-admin/ShellPreview.tsx`. Nav: Clients, Instances, Analytics, Billing, Settings. Отличается от Client Panel только бейджем "Admin" рядом с логотипом — остальной визуальный язык общий.

Проверено: `npx tsc -b --noEmit` и `npm run build` — чисто, без ошибок.

### 2. `/shape-section Platform Admin`
Создана секция `product/sections/platform-admin/`:
- `spec.md` — Clients (CRUD, suspend/reactivate), единая Client Detail страница (инфо + инстансы + биллинг вместе), Instances (все инстансы across клиентов, переход в Client Panel инстанса), Billing только через Client Detail (план, статус оплаты, инвойсы, ручная приостановка), Analytics (метрики платформы, топ по активности, график во времени), Settings (профиль админа + платформенные дефолты). Явно исключено: мульти-админ роли, интеграция с платёжными провайдерами. `shell: platform-admin`.
- `data.json` — 7 клиентов, 10 инстансов, 10 инвойсов, `platformMetrics`, `topByActivity`, `votesTimeseries`. Edge cases: Nova Coworking (0 инстансов, 0 инвойсов — новый клиент), Brew & Barbell (suspended), Ironclad Gyms (overdue + длинная заметка).
- `types.ts` — сущности `ClientAccount`, `Instance`, `Invoice`, `PlatformMetrics`, `ActivityLeader`, `ActivityPoint` + `ClientsListProps` (props на конкретный экран, не на всю секцию целиком).

### 3. `/design-screen` — экран "Clients" (первый из 5 запланированных)
Создано:
- `src/sections/platform-admin/components/ClientsList.tsx` (главный компонент)
- `ClientRow.tsx` (десктоп-таблица + мобильная карточка)
- `ClientActions.tsx` (меню Edit/Suspend·Reactivate/Delete)
- `ClientFormModal.tsx` (New/Edit клиент)
- `ConfirmDialog.tsx` (подтверждение удаления)
- `index.ts`
- Preview-обёртка: `src/sections/platform-admin/ClientsList.tsx`

Ключевые решения: счётчик "needs attention" в хедере (overdue/failed/suspended клиенты видны сразу — прямой ответ на исходный запрос пользователя про видимость оплат); red только точечно (CTA, разделитель под заголовком, красные бейджи проблемных статусов — без зелёного, палитра ограничена red+zinc+stone); десктоп-таблица + мобильные карточки (не горизонтальный скролл); Delete — с подтверждением, Suspend/Reactivate — сразу (обратимые действия).

Верифицировано: `npx tsc -b --noEmit`, `npm run build` — чисто. Визуально в браузере НЕ проверялось (нет доступа к браузеру/скриншотам в этой сессии).

### 4. `/screenshot-design` — заблокировано
Playwright MCP не был установлен → пользователь выполнил `claude mcp add playwright npx @playwright/mcp@latest` (подтверждено `claude mcp list` — статус Connected). Но инструмент так и не появился в этой сессии даже после запрошенного перезапуска.

**Причина:** эта сессия — background job. Список доступных инструментов фиксируется при старте job и не обновляется, даже если основная/foreground-сессия перезапущена. Чтобы `/screenshot-design` заработал, его нужно запускать из новой **не-background** сессии Claude Code.

### 5. Остановка dev-сервера
По просьбе пользователя остановлен background bash-таск `npm run dev` (id `bzxx5n2g0`). Сам background job (эта сессия) остановить изнутри нельзя — нет инструмента для самозавершения.

## Git-статус на момент саммари
Ничего не закоммичено. Изменено/добавлено (см. `git status --short`):
```
M  .claude/commands/design-os/{design-screen,export-product,shape-section}.md
M  src/components/{DesignPage,ExportPage,PhaseNav,PhaseWarningBanner,ScreenDesignPage,ShellDesignPage,SpecCard}.tsx
M  src/lib/{product-loader,router,section-loader,shell-loader}.ts
M  src/types/{product,section}.ts
?? product/                      (весь product-vision/roadmap/design-system/shell/sections — не было в git вообще)
?? src/shell/                    (оба shell'а: client-panel, platform-admin)
?? src/sections/platform-admin/  (новая секция)
```

## Следующие шаги
1. **Скриншот "Clients"** — запустить `/screenshot-design` из свежей не-background сессии (Playwright уже установлен).
2. **Остальные экраны Platform Admin** — `/design-screen` для: Client Detail (инфо + инстансы + биллинг), Instances, Analytics, Settings.
3. **Client Panel** — shell уже есть, но своей секции/данных/экранов пока нет вообще. Нужно пройти `/shape-section` → `/design-screen` для его views (Dashboard, Now Playing/Queue, Playback Rules, Voting Stats, Settings — см. `product/shell/client-panel/spec.md`).
4. **Voting App** — standalone (без shell), тоже ещё не начат.
5. **Playlist Engine** — бэкенд-движок без своего UI; решить, нужен ли ему вообще UI-раздел в Design OS, или это чисто backend-описание в спеке.
6. **`/export-product`** — когда все секции с экранами готовы, сгенерирует multi-shell export package (по одной shell-milestone на каждый shell).
7. Ничего не закоммичено — стоит явно решить, когда коммитить (по правилам сессии коммиты делаются только по явной просьбе).
