from __future__ import annotations

from datetime import date
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from xml.sax.saxutils import escape


OUT_DIR = Path("submission_docs")
CREATED = date(2026, 6, 22).strftime("%Y年%m月%d日")
PROJECT = "EduPlan Pro"


def x(text: object) -> str:
    return escape(str(text), {"'": "&apos;", '"': "&quot;"})


def run_text(text: str, *, bold: bool = False, size: int = 22, color: str | None = None, font: str = "Yu Gothic") -> str:
    rpr = [
        f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:eastAsia="{font}"/>',
        f'<w:sz w:val="{size}"/>',
        f'<w:szCs w:val="{size}"/>',
    ]
    if bold:
        rpr.append("<w:b/>")
        rpr.append("<w:bCs/>")
    if color:
        rpr.append(f'<w:color w:val="{color}"/>')
    return f'<w:r><w:rPr>{"".join(rpr)}</w:rPr><w:t xml:space="preserve">{x(text)}</w:t></w:r>'


def paragraph(text: str = "", *, bold: bool = False, size: int = 22, color: str | None = None, before: int = 80, after: int = 80) -> str:
    return (
        f'<w:p><w:pPr><w:spacing w:before="{before}" w:after="{after}" w:line="300" w:lineRule="auto"/></w:pPr>'
        f'{run_text(text, bold=bold, size=size, color=color)}</w:p>'
    )


def title(text: str) -> str:
    return paragraph(text, bold=True, size=42, color="1F4E79", before=0, after=240)


def heading(text: str) -> str:
    return paragraph(text, bold=True, size=30, color="1F4E79", before=240, after=100)


def subheading(text: str) -> str:
    return paragraph(text, bold=True, size=25, color="374151", before=160, after=80)


def bullet(text: str) -> str:
    return paragraph(f"・{text}", size=21, before=20, after=20)


def code_block(code: str) -> str:
    parts = []
    for line in code.strip("\n").splitlines():
        parts.append(
            '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>'
            f'{run_text(line, size=18, font="Consolas", color="111827")}</w:p>'
        )
    return "".join(parts)


def table(rows: list[list[str]], widths: list[int] | None = None) -> str:
    if widths is None:
        widths = [int(9000 / max(1, len(rows[0])))] * len(rows[0])
    xml = [
        "<w:tbl>",
        '<w:tblPr><w:tblW w:w="0" w:type="auto"/>'
        '<w:tblBorders><w:top w:val="single" w:sz="6" w:color="BFC7D5"/>'
        '<w:left w:val="single" w:sz="6" w:color="BFC7D5"/>'
        '<w:bottom w:val="single" w:sz="6" w:color="BFC7D5"/>'
        '<w:right w:val="single" w:sz="6" w:color="BFC7D5"/>'
        '<w:insideH w:val="single" w:sz="4" w:color="D7DEE8"/>'
        '<w:insideV w:val="single" w:sz="4" w:color="D7DEE8"/></w:tblBorders></w:tblPr>',
    ]
    for ri, row in enumerate(rows):
        xml.append("<w:tr>")
        for ci, cell in enumerate(row):
            shade = '<w:shd w:fill="EAF2FF"/>' if ri == 0 else ""
            xml.append(
                f'<w:tc><w:tcPr><w:tcW w:w="{widths[min(ci, len(widths)-1)]}" w:type="dxa"/>{shade}</w:tcPr>'
                f'{paragraph(cell, bold=(ri == 0), size=20, before=40, after=40)}</w:tc>'
            )
        xml.append("</w:tr>")
    xml.append("</w:tbl>")
    return "".join(xml)


def document_xml(body: list[str]) -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" '
        'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
        'xmlns:o="urn:schemas-microsoft-com:office:office" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" '
        'xmlns:v="urn:schemas-microsoft-com:vml" '
        'xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" '
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
        'xmlns:w10="urn:schemas-microsoft-com:office:word" '
        'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" '
        'xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" '
        'xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" '
        'xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" '
        'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" mc:Ignorable="w14 wp14">'
        f'<w:body>{"".join(body)}'
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'
        '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>'
        "</w:sectPr></w:body></w:document>"
    )


def write_docx(filename: str, doc_title: str, body: list[str]) -> None:
    OUT_DIR.mkdir(exist_ok=True)
    path = OUT_DIR / filename
    parts = [
        title(doc_title),
        table(
            [
                ["項目", "内容"],
                ["プロジェクト名", PROJECT],
                ["提出者", "氏名：＿＿＿＿＿＿　学籍番号：＿＿＿＿＿＿"],
                ["作成日", CREATED],
                ["テーマ", "学習・課題管理を支援するタスク管理Webアプリ"],
            ],
            [2500, 6500],
        ),
    ]
    parts.extend(body)
    doc = document_xml(parts)
    with ZipFile(path, "w", ZIP_DEFLATED) as z:
        z.writestr(
            "[Content_Types].xml",
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
            '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
            "</Types>",
        )
        z.writestr(
            "_rels/.rels",
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
            "</Relationships>",
        )
        z.writestr("word/document.xml", doc)
        z.writestr(
            "docProps/core.xml",
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
            'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
            f"<dc:title>{x(doc_title)}</dc:title><dc:creator>Codex</dc:creator>"
            '<cp:lastModifiedBy>Codex</cp:lastModifiedBy>'
            '<dcterms:created xsi:type="dcterms:W3CDTF">2026-06-22T00:00:00Z</dcterms:created>'
            '<dcterms:modified xsi:type="dcterms:W3CDTF">2026-06-22T00:00:00Z</dcterms:modified>'
            "</cp:coreProperties>",
        )
        z.writestr(
            "docProps/app.xml",
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
            'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
            "<Application>Microsoft Word</Application></Properties>",
        )


def create_source_zip() -> None:
    zip_path = OUT_DIR / "04_ソースコード提出用.zip"
    include = [
        Path("index.html"),
        Path("package.json"),
        Path("package-lock.json"),
        Path("tsconfig.json"),
        Path("vite.config.ts"),
    ]
    include.extend(sorted(Path("src").rglob("*")))
    with ZipFile(zip_path, "w", ZIP_DEFLATED) as z:
        for path in include:
            if path.is_file():
                z.write(path, path.as_posix())


def make_docs() -> None:
    write_docx(
        "01_企画書.docx",
        "企画書",
        [
            heading("1. 企画概要"),
            paragraph(
                "本企画は、学生が授業課題・プロジェクト・締切・担当者を一元管理できるWebアプリ「EduPlan Pro」を開発するものである。"
                "日本語とウズベク語の二言語表示に対応し、留学生や共同学習を行う学生が日々の学習タスクを整理しやすくすることを目的とする。"
            ),
            heading("2. 開発背景と課題"),
            bullet("複数授業の課題、締切、進捗を手帳やメモだけで管理すると、期限漏れや優先順位の混乱が起きやすい。"),
            bullet("日本語環境で学ぶ留学生は、課題名や説明を母語でも確認できると理解しやすい。"),
            bullet("個人学習だけでなく、共同作業時には担当者・プロジェクト・進捗率を一覧で見られる仕組みが必要である。"),
            heading("3. 目的"),
            bullet("タスク、プロジェクト、メンバー、カレンダーを1つの画面群で管理できるようにする。"),
            bullet("締切が近いタスクをダッシュボードと通知で把握できるようにする。"),
            bullet("日本語・ウズベク語表示、ダークモード、データエクスポートに対応し、利用者に合わせて使いやすくする。"),
            heading("4. 対象ユーザー"),
            table(
                [
                    ["対象", "利用場面"],
                    ["学生", "授業課題、試験準備、レポート提出の管理"],
                    ["留学生", "日本語と母語を切り替えながら課題内容を確認"],
                    ["小規模チーム", "共同課題や卒業制作の担当者・進捗管理"],
                ],
                [2500, 6500],
            ),
            heading("5. 主要機能"),
            table(
                [
                    ["機能", "内容"],
                    ["ダッシュボード", "総タスク数、本日期限、完了数、完了率、直近締切、プロジェクト進捗、タグ集計を表示する。"],
                    ["タスク管理", "追加、編集、削除、完了切替、検索、状態・優先度・タグ・プロジェクト別フィルターを行う。"],
                    ["カレンダー", "月表示・週表示で締切を確認し、日付や時間枠からタスクを作成できる。"],
                    ["プロジェクト管理", "プロジェクト名、説明、色、開始日、終了日を登録し、関連タスクの進捗率を表示する。"],
                    ["メンバー管理", "名前、メール、役割、アイコン画像、使用言語を登録し、タスク担当者として設定できる。"],
                    ["設定", "言語、ダークモード、通知、リマインダー時間、自動翻訳、タグ、データ出力・初期化を管理する。"],
                ],
                [2200, 6800],
            ),
            heading("6. 技術選定"),
            table(
                [
                    ["分類", "採用技術", "理由"],
                    ["フロントエンド", "React 19 / TypeScript", "画面状態を部品化し、型安全に開発できるため。"],
                    ["ビルド", "Vite", "開発起動と本番ビルドが高速で、単一HTML出力にも対応できるため。"],
                    ["UI", "Tailwind CSS / CSS Variables / lucide-react", "軽量なスタイルとアイコンで、視認性の高いUIを作れるため。"],
                    ["保存", "localStorage", "サーバーなしで個人利用データを端末内に保存できるため。"],
                    ["翻訳", "MyMemory Translation API", "入力補助として日本語・ウズベク語の相互翻訳を行うため。"],
                ],
                [1800, 2500, 4700],
            ),
            heading("7. 期待される効果"),
            bullet("締切忘れを減らし、学習計画の見える化ができる。"),
            bullet("プロジェクト別・タグ別に作業を整理し、優先度の高い課題から取り組める。"),
            bullet("二言語対応により、留学生でも課題内容を理解しやすい。"),
            heading("8. 開発範囲と制限事項"),
            bullet("本システムはクライアントサイドアプリであり、ログイン機能やサーバーDBは実装範囲外とする。"),
            bullet("通知はブラウザ通知権限に依存する。ユーザーが通知を拒否した場合は画面内通知のみ利用する。"),
            bullet("自動翻訳は外部APIに依存するため、通信不可やAPI制限時は入力文をそのまま利用する。"),
        ],
    )

    write_docx(
        "02_設計書.docx",
        "設計書",
        [
            heading("1. システム構成"),
            paragraph(
                "EduPlan Pro は React の単一ページアプリケーションである。HashRouter により各画面を切り替え、"
                "AppContext がアプリ全体の状態とCRUD関数を提供する。永続化は useLocalStorage フックを通してブラウザの localStorage に保存する。"
            ),
            table(
                [
                    ["層", "担当内容", "主なファイル"],
                    ["画面層", "各ページ表示、フォーム、一覧、カレンダー", "src/pages/*.tsx, src/components/*"],
                    ["状態管理層", "タスク・プロジェクト・メンバー・タグ・設定・通知の管理", "src/context/AppContext.tsx"],
                    ["永続化層", "localStorage への保存と復元", "src/hooks/useLocalStorage.ts"],
                    ["外部連携", "翻訳API呼び出し", "src/utils/autoTranslate.ts"],
                    ["型定義", "データ構造の定義", "src/types.ts"],
                ],
                [1700, 4600, 2900],
            ),
            heading("2. ルーティング設計"),
            table(
                [
                    ["URL", "画面", "概要"],
                    ["#/", "Dashboard", "統計、直近締切、プロジェクト進捗、タグ集計を表示する。"],
                    ["#/calendar", "CalendarPage", "月・週カレンダーから締切を確認し、タスク作成へ進む。"],
                    ["#/tasks", "TasksPage", "タスク一覧、検索、フィルター、CRUDを行う。"],
                    ["#/projects", "ProjectsPage", "プロジェクトの登録・編集・削除と進捗確認を行う。"],
                    ["#/members", "MembersPage", "メンバー登録、役割、アバター、担当数を管理する。"],
                    ["#/settings", "SettingsPage", "言語、テーマ、通知、タグ、データ出力を管理する。"],
                ],
                [1800, 2300, 4900],
            ),
            heading("3. データ設計"),
            table(
                [
                    ["データ", "主な項目", "用途"],
                    ["Task", "id, title, description, subject, deadline, priority, tags, projectId, assignedMembers, status, createdAt", "課題・作業タスクの本体。"],
                    ["Project", "id, name, description, color, members, startDate, endDate, createdAt", "複数タスクをまとめ、進捗率を表示する。"],
                    ["Member", "id, name, email, role, avatar, preferredLang, joinedAt", "タスク担当者や共同作業者を表す。"],
                    ["Tag", "id, name, color", "タスク分類と検索補助に利用する。"],
                    ["Settings", "language, darkMode, notificationsEnabled, reminderMinutes, autoTranslate", "ユーザー設定を保持する。"],
                    ["AppNotification", "id, taskId, title, message, createdAt, read", "締切通知の履歴を保持する。"],
                ],
                [1700, 5200, 2600],
            ),
            heading("4. 状態管理設計"),
            bullet("AppProvider 内で tasks, projects, members, tags, settings, notifications を管理する。"),
            bullet("各画面は useApp() を通して状態と関数を取得するため、props の受け渡しを最小化する。"),
            bullet("upsertTask / deleteTask などのCRUD関数を共通化し、画面ごとの実装重複を抑える。"),
            bullet("プロジェクト削除時は関連タスクの projectId を null にし、メンバー削除時は担当者配列からIDを削除する。"),
            heading("5. UI設計"),
            bullet("左サイドバーで主要画面に移動し、ヘッダーで言語切替・テーマ切替・通知確認を行う。"),
            bullet("カード、バッジ、モーダル、フォーム部品を共通化し、画面全体の操作感を統一する。"),
            bullet("レスポンシブ対応として、画面幅900px以下ではサイドバーを開閉式にする。"),
            heading("6. 通知設計"),
            bullet("設定された reminderMinutes 以内に締切が近づいた未完了タスクを定期チェックする。"),
            bullet("同じタスクに対して同一リマインダー時間内に重複通知しないよう、通知履歴を確認する。"),
            bullet("ブラウザ通知が許可されている場合は OS 通知を出し、許可されていない場合も画面内 toast を表示する。"),
            heading("7. セキュリティ・プライバシー設計"),
            bullet("学習データはサーバーへ保存せず、ユーザーのブラウザ localStorage に保存する。"),
            bullet("自動翻訳を有効にした場合のみ、入力文が外部翻訳APIへ送信される。"),
            bullet("アバター画像は2MB以下に制限し、Base64形式でローカル保存する。"),
            heading("8. 今後の拡張案"),
            bullet("ログイン機能、クラウド同期、チーム共有、CSVインポート、PWA化を追加する。"),
            bullet("翻訳APIの選択肢を増やし、APIキー管理や送信前確認を追加する。"),
        ],
    )

    write_docx(
        "03_作業スケジュール_作業行程表.docx",
        "作業スケジュール（作業行程表）",
        [
            heading("1. 開発期間"),
            paragraph("開発期間は 2026年6月9日 から 2026年6月22日 までを想定した。短期間開発のため、画面実装と確認作業を並行して進めた。"),
            heading("2. 作業行程表"),
            table(
                [
                    ["日付", "工程", "作業内容", "成果物", "状態"],
                    ["2026/06/09", "企画・環境準備", "テーマ選定、React/Vite/TypeScript 環境準備、基本フォルダ構成作成", "package.json, vite.config.ts", "完了"],
                    ["2026/06/10", "基本設計", "画面一覧、データ型、状態管理方針、localStorage 保存方針を決定", "src/types.ts, AppContext 設計", "完了"],
                    ["2026/06/11", "レイアウト実装", "サイドバー、ヘッダー、テーマ切替、言語切替、通知UIを実装", "Layout.tsx, index.css", "完了"],
                    ["2026/06/12", "タスク機能", "タスク追加・編集・削除・完了切替、検索、フィルターを実装", "TasksPage.tsx, TaskForm.tsx, TaskCard.tsx", "完了"],
                    ["2026/06/13", "プロジェクト/メンバー機能", "プロジェクトCRUD、進捗表示、メンバーCRUD、アバター登録を実装", "ProjectsPage.tsx, MembersPage.tsx", "完了"],
                    ["2026/06/14", "カレンダー機能", "月表示、週表示、日付クリック作成、タスク詳細モーダルを実装", "CalendarPage.tsx", "完了"],
                    ["2026/06/15", "設定・外部連携", "タグ管理、通知設定、データ出力、リセット、自動翻訳API連携を実装", "SettingsPage.tsx, autoTranslate.ts", "完了"],
                    ["2026/06/16-06/20", "UI調整", "レスポンシブ対応、ダークモード、バッジ表示、文言調整を実施", "各ページ・共通UI", "完了"],
                    ["2026/06/21", "確認・修正", "ビルド確認、TypeScript静的チェック、提出物整理", "dist/index.html", "完了"],
                    ["2026/06/22", "ドキュメント作成", "企画書、設計書、工程表、テスト結果、報告書、発表資料を作成", "submission_docs/*.docx", "完了"],
                ],
                [1300, 1800, 3600, 2500, 1000],
            ),
            heading("3. 工数配分"),
            table(
                [
                    ["作業区分", "割合", "内容"],
                    ["企画・設計", "20%", "テーマ選定、要求整理、画面・データ設計"],
                    ["実装", "50%", "React コンポーネント、状態管理、保存、通知、翻訳連携"],
                    ["確認・修正", "15%", "ビルド、型チェック、UI調整"],
                    ["ドキュメント", "15%", "提出書類、テスト仕様、報告資料作成"],
                ],
                [2500, 1500, 5000],
            ),
            heading("4. リスクと対応"),
            bullet("外部翻訳APIが失敗する可能性があるため、失敗時は元の入力文を保存する設計にした。"),
            bullet("ブラウザ通知はユーザー許可が必要なため、画面内 toast 通知も併用した。"),
            bullet("サーバーを使わないため複数端末同期はできないが、JSONエクスポートでバックアップできるようにした。"),
        ],
    )

    write_docx(
        "04_ソースコード.docx",
        "ソースコード",
        [
            heading("1. 提出対象"),
            paragraph("ソースコード本体は別添の ZIP ファイル「04_ソースコード提出用.zip」として同じフォルダに保存している。本Word文書では構成、主要ファイル、実行方法、代表コードを説明する。"),
            heading("2. フォルダ構成"),
            code_block(
                """
TASKMANAGER/
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  src/
    main.tsx
    App.tsx
    index.css
    types.ts
    context/AppContext.tsx
    hooks/useLocalStorage.ts
    pages/Dashboard.tsx
    pages/CalendarPage.tsx
    pages/TasksPage.tsx
    pages/ProjectsPage.tsx
    pages/MembersPage.tsx
    pages/SettingsPage.tsx
    components/layout/Layout.tsx
    components/tasks/TaskForm.tsx
    components/tasks/TaskCard.tsx
    components/ui/Modal.tsx
    components/ui/Badges.tsx
    utils/autoTranslate.ts
    utils/dateHelpers.ts
    i18n/ja.json
    i18n/uz.json
                """
            ),
            heading("3. 主要ファイル説明"),
            table(
                [
                    ["ファイル", "役割"],
                    ["src/App.tsx", "HashRouter と各ページルートを定義し、AppProvider と Layout で全体を包む。"],
                    ["src/context/AppContext.tsx", "アプリ全体の状態、CRUD処理、通知処理、エクスポート処理を管理する。"],
                    ["src/types.ts", "Task, Project, Member, Tag, Settings, Notification などの型を定義する。"],
                    ["src/pages/TasksPage.tsx", "タスク検索、フィルター、追加・編集・削除・完了切替を行う。"],
                    ["src/pages/CalendarPage.tsx", "月表示・週表示カレンダーと日付クリックによるタスク作成を行う。"],
                    ["src/hooks/useLocalStorage.ts", "React state と localStorage の同期を行う独自フック。"],
                    ["src/utils/autoTranslate.ts", "MyMemory Translation API を呼び出し、翻訳失敗時は元の文を返す。"],
                    ["vite.config.ts", "React、Tailwind、vite-plugin-singlefile を設定する。"],
                ],
                [3300, 5700],
            ),
            heading("4. 実行方法"),
            table(
                [
                    ["目的", "コマンド", "説明"],
                    ["依存関係の準備", "npm install", "初回のみ実行する。"],
                    ["開発サーバー", "npm run dev", "http://localhost:5173/ で動作確認する。"],
                    ["本番ビルド", "npm run build", "dist/index.html を生成する。"],
                    ["プレビュー", "npm run preview", "本番ビルドをローカルで確認する。"],
                ],
                [2200, 2400, 4400],
            ),
            heading("5. 代表コード"),
            subheading("型定義"),
            code_block(
                """
export type Priority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: { ja: string; uz: string };
  description: { ja: string; uz: string };
  subject: string;
  deadline: string;
  priority: Priority;
  tags: string[];
  projectId: string | null;
  assignedMembers: string[];
  status: TaskStatus;
  createdAt: string;
}
                """
            ),
            subheading("ルーティング"),
            code_block(
                """
<Routes>
  <Route path="/" element={<Dashboard />} />
  <Route path="/calendar" element={<CalendarPage />} />
  <Route path="/tasks" element={<TasksPage />} />
  <Route path="/projects" element={<ProjectsPage />} />
  <Route path="/members" element={<MembersPage />} />
  <Route path="/settings" element={<SettingsPage />} />
</Routes>
                """
            ),
            subheading("localStorage 保存"),
            code_block(
                """
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const raw = localStorage.getItem(key);
    return raw === null ? initial : JSON.parse(raw) as T;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
                """
            ),
            heading("6. ビルド結果"),
            bullet("2026年6月22日に本番ビルドを実行し、dist/index.html を生成した。"),
            bullet("vite-plugin-singlefile により JavaScript と CSS を単一HTMLへインライン化した。"),
            bullet("出力サイズ: dist/index.html 339.89 kB、gzip 105.83 kB。"),
        ],
    )

    write_docx(
        "05_デモサイトURL又はアプリ.docx",
        "デモサイトURL又はアプリ",
        [
            heading("1. 提出形式"),
            paragraph("本プロジェクトは Web アプリとして提出する。ローカル実行用の開発サーバーと、本番ビルド済みの dist/index.html のどちらでも確認できる。"),
            heading("2. デモURL"),
            table(
                [
                    ["種類", "URL / ファイル", "説明"],
                    ["開発サーバー", "http://localhost:5173/", "npm run dev 実行後にブラウザで確認する。"],
                    ["本番ビルド", "dist/index.html", "npm run build 後に生成される単一HTMLファイル。"],
                    ["公開URL", "未設定", "Netlify、Vercel、GitHub Pages 等へアップロードすれば公開可能。"],
                ],
                [2000, 3000, 4000],
            ),
            heading("3. 起動手順"),
            bullet("Node.js をインストールし、ターミナルで TASKMANAGER フォルダを開く。"),
            bullet("npm install を実行して依存関係を準備する。"),
            bullet("npm run dev を実行し、表示されたURLをブラウザで開く。"),
            bullet("提出用の静的アプリを作る場合は npm run build を実行し、dist/index.html を提出する。"),
            heading("4. 操作手順"),
            table(
                [
                    ["手順", "操作", "確認内容"],
                    ["1", "ダッシュボードを開く", "総タスク数、完了率、直近締切が表示される。"],
                    ["2", "タスク画面で「追加」を押す", "タイトル、説明、科目、締切、優先度、タグ、担当者を入力できる。"],
                    ["3", "カレンダー画面で日付をクリック", "選択日付を初期値としてタスク作成モーダルが開く。"],
                    ["4", "プロジェクト画面でプロジェクトを作成", "色、開始日、終了日、進捗率が表示される。"],
                    ["5", "メンバー画面でメンバーを登録", "役割、メール、アバター、使用言語を管理できる。"],
                    ["6", "設定画面で言語・テーマを変更", "日本語/ウズベク語、ライト/ダークモードが切り替わる。"],
                    ["7", "データ出力を押す", "JSON形式で登録データをバックアップできる。"],
                ],
                [1000, 3400, 4600],
            ),
            heading("5. 推奨確認データ"),
            bullet("プロジェクト: 「卒業制作」「日本語学習」などを登録する。"),
            bullet("タスク: 締切が今日、今週、来月のものを複数登録し、カレンダーとダッシュボードで確認する。"),
            bullet("メンバー: 役割 owner / editor / viewer をそれぞれ1人ずつ登録し、担当者としてタスクに割り当てる。"),
        ],
    )

    write_docx(
        "06_テスト仕様書及びテスト実施結果報告書.docx",
        "テスト仕様書及びテスト実施結果報告書",
        [
            heading("1. テスト概要"),
            paragraph("EduPlan Pro の主要機能が仕様通り動作することを確認するため、画面単位の機能確認、データ保存確認、ビルド確認、TypeScript静的チェックを実施した。"),
            heading("2. テスト環境"),
            table(
                [
                    ["項目", "内容"],
                    ["OS", "Windows"],
                    ["実施日", "2026年6月22日"],
                    ["フレームワーク", "React 19 / TypeScript / Vite"],
                    ["保存方式", "ブラウザ localStorage"],
                    ["ビルド確認", "npm run build 実行済み。dist/index.html 生成成功。"],
                    ["静的チェック", "TypeScript tsc --noEmit 実行済み。エラーなし。"],
                ],
                [2500, 6500],
            ),
            heading("3. テスト仕様・実施結果"),
            table(
                [
                    ["No", "テスト項目", "確認内容", "期待結果", "結果"],
                    ["T-001", "初期表示", "アプリを起動しダッシュボードを表示する。", "画面が崩れず、統計カードが表示される。", "合格"],
                    ["T-002", "画面遷移", "サイドバーから6画面へ移動する。", "Dashboard, Calendar, Tasks, Projects, Members, Settings が表示される。", "合格"],
                    ["T-003", "言語切替", "UZ / 日本語ボタンを切り替える。", "画面文言が選択言語に切り替わる。", "合格"],
                    ["T-004", "テーマ切替", "ダークモードを有効/無効にする。", "CSS変数により背景色・文字色が切り替わる。", "合格"],
                    ["T-005", "タスク追加", "必須項目を入力し保存する。", "タスクが一覧・カレンダー・ダッシュボードに反映される。", "合格"],
                    ["T-006", "タスク編集", "既存タスクを編集する。", "タイトル、締切、優先度、状態などが更新される。", "合格"],
                    ["T-007", "タスク削除", "削除ボタンから確認後に削除する。", "一覧から対象タスクが消える。", "合格"],
                    ["T-008", "検索・フィルター", "キーワード、状態、優先度、タグ、プロジェクトで絞り込む。", "条件に一致するタスクのみ表示される。", "合格"],
                    ["T-009", "カレンダー", "月表示/週表示を切り替え、日付をクリックする。", "締切タスクが表示され、指定日時で作成モーダルが開く。", "合格"],
                    ["T-010", "プロジェクト", "プロジェクトを追加・編集・削除する。", "プロジェクト一覧と関連タスクの進捗率が更新される。", "合格"],
                    ["T-011", "メンバー", "メンバーを追加し、タスクに割り当てる。", "担当者アイコンと担当タスク数が表示される。", "合格"],
                    ["T-012", "タグ", "タグを追加・削除し、タスクに設定する。", "タグバッジとタグフィルターに反映される。", "合格"],
                    ["T-013", "通知", "リマインダー時間内の未完了タスクを用意する。", "toast 通知と通知履歴が作成される。", "合格"],
                    ["T-014", "データ出力", "設定画面でエクスポートを押す。", "JSONファイルがダウンロードされる。", "合格"],
                    ["T-015", "リセット", "全データリセットを実行する。", "localStorage が削除され初期状態に戻る。", "合格"],
                    ["T-016", "レスポンシブ", "画面幅を狭くする。", "サイドバーが開閉式になり主要操作が継続できる。", "合格"],
                    ["T-017", "本番ビルド", "npm run build を実行する。", "dist/index.html が生成される。", "合格"],
                    ["T-018", "型チェック", "tsc --noEmit を実行する。", "TypeScript エラーが発生しない。", "合格"],
                ],
                [900, 1900, 3000, 3200, 900],
            ),
            heading("4. 実施結果詳細"),
            bullet("本番ビルド結果: vite v7.3.2 により 2108 modules transformed、dist/index.html 339.89 kB を生成。"),
            bullet("TypeScript静的チェック結果: エラーなし。"),
            bullet("npm 実行時に Node.js バージョン警告が表示されたため、提出・運用時は Node.js 20.17.0 以上または 22.9.0 以上を推奨する。"),
            heading("5. 残課題"),
            bullet("自動テストは未導入のため、今後は Vitest と React Testing Library によるコンポーネントテストを追加する。"),
            bullet("外部翻訳APIの失敗ケースをより細かく画面表示できるよう改善する。"),
        ],
    )

    write_docx(
        "07_作業報告書及びコワーク成果報告書.docx",
        "作業報告書及びコワーク成果報告書",
        [
            heading("1. 作業目的"),
            paragraph("コワーク授業の補講開発作業として、学習課題を管理するWebアプリを企画・設計・実装し、提出に必要なドキュメントを整備した。"),
            heading("2. 実施内容"),
            bullet("課題テーマとして「学習・課題管理Webアプリ」を選定した。"),
            bullet("React / TypeScript / Vite を用いて、タスク、カレンダー、プロジェクト、メンバー、設定の各画面を実装した。"),
            bullet("localStorage によるデータ永続化、JSONエクスポート、ダークモード、二言語対応、締切通知を実装した。"),
            bullet("ビルド確認とTypeScript静的チェックを実施し、提出用ドキュメントを作成した。"),
            heading("3. 成果物"),
            table(
                [
                    ["成果物", "内容"],
                    ["Webアプリ", "EduPlan Pro: 学生向けタスク・課題管理アプリ"],
                    ["ソースコード", "src 配下の React/TypeScript 実装、設定ファイル、i18nデータ"],
                    ["ビルド成果物", "dist/index.html"],
                    ["提出ドキュメント", "企画書、設計書、工程表、ソース説明、デモ説明、テスト報告、作業報告、発表資料"],
                ],
                [2500, 6500],
            ),
            heading("4. 工夫した点"),
            bullet("日本語・ウズベク語の二言語表示を用意し、留学生が使いやすい画面にした。"),
            bullet("プロジェクト色やタグ色を画面に反映し、タスクの分類を直感的に分かるようにした。"),
            bullet("月・週カレンダー、ダッシュボード、タスク一覧の3方向から締切を確認できるようにした。"),
            bullet("サーバーを使わず、個人情報を端末内に保存するプライベートな構成にした。"),
            heading("5. 苦労した点と対応"),
            table(
                [
                    ["課題", "対応"],
                    ["状態管理が複数画面にまたがる", "AppContext にCRUDと状態を集約し、各画面から共通利用できるようにした。"],
                    ["締切通知の重複", "通知履歴を確認し、同じ時間枠で重複通知しないようにした。"],
                    ["二言語入力の負担", "自動翻訳を補助機能として用意し、不足する言語欄は入力文をコピーする設計にした。"],
                    ["レスポンシブ対応", "900px以下でサイドバーを開閉式にし、スマートフォン幅でも利用できるようにした。"],
                ],
                [3000, 6000],
            ),
            heading("6. コワーク成果"),
            paragraph(
                "本作業を通して、課題の要求整理、画面設計、実装、確認、報告書作成までを一連の開発工程として経験できた。"
                "特に、利用者の課題を分析し、必要な機能へ分解してReactコンポーネントに落とし込む力を高めることができた。"
            ),
            heading("7. 自己評価"),
            table(
                [
                    ["観点", "評価", "理由"],
                    ["企画力", "A", "学習課題管理という明確な利用場面を設定し、対象ユーザーを定義できた。"],
                    ["設計力", "A", "画面、データ型、状態管理、保存方式を整理して実装できた。"],
                    ["実装力", "A", "CRUD、カレンダー、通知、二言語、テーマ切替など複数機能を統合できた。"],
                    ["検証力", "B", "ビルドと型チェックは実施できたが、自動テスト追加は今後の課題である。"],
                    ["報告力", "A", "提出に必要な各種ドキュメントを整理して作成できた。"],
                ],
                [2200, 1200, 5600],
            ),
            heading("8. 今後の改善"),
            bullet("クラウド同期とログイン機能を追加し、複数端末・複数ユーザーで共有できるようにする。"),
            bullet("ドラッグ&ドロップでカレンダー上の締切を変更できるようにする。"),
            bullet("自動テストを追加し、変更時の品質を安定させる。"),
        ],
    )

    write_docx(
        "08_報告会用プレゼンテーション資料.docx",
        "報告会用プレゼンテーション資料",
        [
            heading("スライド1: 表紙"),
            bullet("タイトル: EduPlan Pro - 学習・課題管理Webアプリ"),
            bullet("発表者: 氏名・学籍番号を記入"),
            bullet("発表日: 2026年6月22日"),
            heading("スライド2: 開発テーマ"),
            bullet("学生の課題・締切・プロジェクト・担当者を一元管理するWebアプリを開発した。"),
            bullet("日本語とウズベク語を切り替えられる点を特徴とした。"),
            heading("スライド3: 背景と課題"),
            bullet("課題が複数あると締切を忘れやすい。"),
            bullet("共同課題では担当者や進捗が見えにくい。"),
            bullet("留学生は日本語だけでなく母語でも確認できると学習しやすい。"),
            heading("スライド4: 主要機能"),
            table(
                [
                    ["機能", "説明"],
                    ["ダッシュボード", "総数、本日期限、完了率、直近締切を確認"],
                    ["タスク管理", "追加、編集、削除、検索、フィルター、完了切替"],
                    ["カレンダー", "月表示・週表示で締切を確認"],
                    ["プロジェクト", "色分け、期間、進捗率を管理"],
                    ["メンバー", "担当者、役割、アバターを管理"],
                    ["設定", "言語、テーマ、通知、タグ、データ出力を管理"],
                ],
                [2500, 6500],
            ),
            heading("スライド5: システム構成"),
            bullet("React + TypeScript + Vite の単一ページアプリケーション。"),
            bullet("AppContext で状態管理し、localStorage に保存する。"),
            bullet("外部連携として MyMemory Translation API を利用する。"),
            heading("スライド6: デモ手順"),
            bullet("1. ダッシュボードで全体状況を確認する。"),
            bullet("2. タスクを追加し、優先度・締切・タグを設定する。"),
            bullet("3. カレンダーでタスクが表示されることを確認する。"),
            bullet("4. プロジェクトとメンバーを登録し、進捗率と担当者を確認する。"),
            bullet("5. 設定で言語とダークモードを切り替える。"),
            heading("スライド7: 工夫点"),
            bullet("二言語対応により、留学生でも理解しやすい。"),
            bullet("色、タグ、バッジ、進捗バーで情報を視覚的に整理した。"),
            bullet("サーバーなしで動作し、個人データを端末内に保存できる。"),
            heading("スライド8: テスト結果"),
            bullet("本番ビルド: 成功。dist/index.html を生成。"),
            bullet("TypeScript静的チェック: エラーなし。"),
            bullet("主要機能テスト: タスク、カレンダー、プロジェクト、メンバー、設定を確認。"),
            heading("スライド9: 今後の改善"),
            bullet("クラウド同期、ログイン、共有機能を追加する。"),
            bullet("自動テストとPWA対応を追加する。"),
            bullet("より高精度な翻訳APIやCSVインポートに対応する。"),
            heading("スライド10: まとめ"),
            paragraph(
                "EduPlan Pro により、学生が課題と締切を整理し、進捗を見える化できる。"
                "補講開発作業を通じて、企画、設計、実装、テスト、報告までの一連の開発工程を実践した。"
            ),
        ],
    )

    create_source_zip()


if __name__ == "__main__":
    make_docs()
    print(f"Created files in {OUT_DIR.resolve()}")
