/* English UI for Anime2.5DRig.
 *
 * Translates the page in place instead of editing the upstream sources, so upstream
 * merges stay trivial: static text, tooltips and aria labels, and everything the app
 * writes later (status messages, layer list, diagnostics), via a MutationObserver.
 * Add ?lang=ja to the URL to keep the original Japanese.
 *
 * Order per string: exact match -> patterns for text assembled at runtime ->
 * known fragments (longest first) -> Japanese punctuation.
 */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('lang') === 'ja') return;

  const JA = /[　-ヿ㐀-鿿＀-￯]/;

  // Whole strings (whitespace-normalised).
  const EXACT = {
    // header and stage
    'Anime2.5DRig — PSDドロップで動くアバター': 'Anime2.5DRig — drop a PSD, get a moving avatar',
    'サンプルA': 'Sample A', 'サンプルB': 'Sample B', 'モデル未読込': 'No model loaded',
    'PSDを開く': 'Open PSD', '一時停止': 'Pause', 'PNG保存': 'Save PNG', '録画': 'Record', '使い方': 'Help',
    '背景の市松模様は出力されません': 'The checkerboard background is not exported',
    'アンカー編集': 'Edit anchors', '全体': 'Fit',
    '点をドラッグして基準位置を調整（矢印キーで1px・Shift+矢印で10px）。Esc または E で終了':
      'Drag the points to adjust the anchors (arrow keys: 1 px, Shift+arrows: 10 px). Esc or E to finish',
    'PSDを読み込むと編集を始められます': 'Load a PSD to start editing',
    'イラストに、動きを。': 'Bring your art to life.',
    'パーツ分けしたPSDをドロップ。': 'Drop a PSD split into parts.',
    '目・口・髪を読み取り、その場で動き出します。': 'Eyes, mouth and hair are detected and it starts moving right away.',
    'RGB / 8bit PSD・128MBまで': 'RGB / 8-bit PSD, up to 128 MB',
    'レイヤー名は face / eyewhite / mouth_open や「顔・白目・前髪」など。フォルダにも対応。':
      'Layer names like face / eyewhite / mouth_open (Japanese names work too). Folders are supported.',
    'PSDファイルを選ぶ': 'Choose a PSD file', 'サンプルAを読み込む': 'Load sample A', 'サンプルBを読み込む': 'Load sample B',
    'READMEを読む': 'Read the README', '読み込みを中止': 'Cancel loading',
    // workspace
    'モデルを調整': 'Adjust model', 'ショートカット': 'Shortcuts', 'すべて畳む': 'Collapse', 'すべて開く': 'Expand all',
    '設定を検索': 'Search settings', '一致する設定がありません': 'No matching settings',
    '自動': 'Automatic', 'アイドル': 'Idle', '自動まばたき': 'Auto blink', 'ランダム動作': 'Random motion',
    'ランダム口パク': 'Random lip flap', 'カメラ追従': 'Camera tracking', 'マウス追従': 'Follow mouse',
    'マイク口パク': 'Mic lip sync', '髪の物理': 'Hair physics',
    '表情プリセット': 'Expression presets', '通常': 'Neutral', '笑顔': 'Smile', '薄目': 'Half-closed', '驚き': 'Surprised',
    'ジト目': 'Glare', 'ウインク左': 'Wink left', 'ウインク右': 'Wink right',
    '同じボタンかキーをもう一度押すと解除。': 'Press the same button or key again to clear it;',
    'で解除。': 'clears any preset.',
    '顔の向き': 'Head angle', '角度 X': 'Angle X', '角度 Y': 'Angle Y', '角度 Z': 'Angle Z',
    '目': 'Eyes', '左目の開き': 'Left eye open', '右目の開き': 'Right eye open', '視線 X': 'Gaze X', '視線 Y': 'Gaze Y',
    '瞳スケール': 'Iris scale', '閉じ目スケール左': 'Closed-eye scale L', '閉じ目スケール右': 'Closed-eye scale R',
    '閉じやすさ': 'Blink ease', '差分 上下': 'Closed-eye offset Y', '差分 角度': 'Closed-eye angle',
    '眉': 'Brows', '眉（上下）': 'Brows (up/down)', '眉角度 対称': 'Brow angle (both)', '眉角度 左': 'Brow angle L', '眉角度 右': 'Brow angle R',
    '口': 'Mouth', '開き': 'Open', '形（笑い）': 'Shape (smile)', '閉じ口 上下': 'Closed mouth offset Y', '閉じ口 角度': 'Closed mouth angle',
    '口スケール': 'Mouth scale',
    '前髪': 'Front hair', '揺れ': 'Sway', '柔らかさ': 'Softness', 'ブロック左': 'Block left', 'ブロック中央': 'Block centre', 'ブロック右': 'Block right',
    '体・物理': 'Body & physics', '体の傾き': 'Body tilt', '腕の高さ': 'Arm height', '腕位置補正': 'Arm position fix',
    '胸の揺れ': 'Chest bounce', '胸位置 上下': 'Chest position Y', '後髪の揺れ': 'Back hair sway', '後髪柔らかさ': 'Back hair softness',
    '小物の揺れ': 'Accessory sway',
    'アンカー（基準点）': 'Anchors (reference points)',
    '目・口・首などの自動検出位置がずれているときに、プレビュー上でドラッグして直せます。':
      'If the detected eye, mouth or neck positions are off, drag them into place on the preview.',
    'アンカーを編集': 'Edit anchors', '自動検出の位置に戻す': 'Reset to detected positions',
    'カメラ・マイク': 'Camera & mic',
    'カメラ追従は顔のランドマークから、頭の向き・まばたき・視線・口・眉・笑顔を読み取ります。':
      'Camera tracking reads head angle, blinks, gaze, mouth, brows and smile from face landmarks.',
    '正面を記録（キャリブレーション）': 'Record neutral face (calibrate)', '記録を消す': 'Clear calibration',
    '未記録（標準の顔の比率で判定します）': 'Not calibrated (uses standard face proportions)',
    '左右のまばたきを連動（オフでウインクを検出）': 'Link both eyes (off: detect winks)',
    '眉を追跡': 'Track brows', '笑顔（口の形）を追跡': 'Track smile (mouth shape)', 'カメラ映像を小さく表示': 'Show small camera preview',
    '頭の感度': 'Head sensitivity', 'まばたき感度': 'Blink sensitivity', '口の感度': 'Mouth sensitivity', '眉の感度': 'Brow sensitivity',
    '視線の感度': 'Gaze sensitivity', 'なめらかさ': 'Smoothing', 'マイク感度': 'Mic sensitivity', 'ノイズゲート': 'Noise gate',
    'OBS連携': 'OBS link',
    'start_obs.bat（obs_server.py）で開くと、このブラウザで開いたPSD・調整・表情がOBSへ自動で反映されます。':
      'When opened through obs_server.py (start_obs.bat on Windows), the PSD, adjustments and expressions in this browser are mirrored to OBS.',
    'OBS表示へ同期する': 'Sync to OBS', 'コピー': 'Copy',
    'OBSの「ブラウザ」ソースに上のURLを設定します。幅・高さはPSDのサイズに合わせてください。':
      'Use the URL above in an OBS Browser source. Set its width and height to the PSD size.',
    '書き出し': 'Export', '背景': 'Background', '透過': 'Transparent', 'グリーンバック': 'Green screen', 'ダーク': 'Dark',
    '録画の長さ': 'Recording length', '3秒': '3 s', '5秒': '5 s', '10秒': '10 s', '15秒': '15 s', '30秒': '30 s', '60秒': '60 s',
    'フレームレート': 'Frame rate', '形式': 'Format', 'PNGを保存': 'Save PNG', '録画を開始': 'Start recording',
    '動画は元のPSDサイズで書き出します。透過はWebM（Chrome / Edge）で保持されます。':
      'Videos are exported at the PSD size. Transparency is kept in WebM (Chrome / Edge).',
    '保存・設定': 'Save & settings', '調整を保存': 'Save adjustments', '調整を保存 ●': 'Save adjustments ●',
    '保存状態に戻す': 'Revert to saved', '設定JSONを書き出す': 'Export settings JSON', '設定JSONを読み込む': 'Import settings JSON',
    '数値リセット': 'Reset values', '軽量PSDを保存': 'Save lightweight PSD',
    '調整はこのブラウザにモデル別で保存。別の環境へはJSONで持ち出せます（JSONはプレビューにドロップしても読み込めます）。':
      'Adjustments are saved per model in this browser. Use the JSON to take them elsewhere (you can also drop a JSON onto the preview).',
    'レイヤー': 'Layers',
    '上が奥、下が手前。ドラッグか ↑↓ で並べ替え、▸ で濃さ・奥行きを調整します。':
      'Top is furthest back, bottom is nearest. Drag or use ↑↓ to reorder; ▸ adjusts opacity and depth.',
    'レイヤー設定を初期化': 'Reset layer settings', 'PSDの読み込み後に表示されます': 'Shown after a PSD is loaded',
    'モデル情報・診断': 'Model info & diagnostics', 'キーボードショートカット': 'Keyboard shortcuts',
    // tooltips and aria labels
    'パーツ分けPSDをドロップするだけで、自動リギングされて動き出す2.5Dアバターツール':
      'A 2.5D avatar tool: drop a PSD split into parts and it is rigged automatically',
    'サンプルを読み込む': 'Load a sample', 'sample2.psd を読み込む': 'Load sample2.psd', 'sample.psd を読み込む': 'Load sample.psd',
    'OBS連携の設定を開く': 'Open the OBS link settings', 'PSDを開く（Ctrl+O）': 'Open PSD (Ctrl+O)', '履歴': 'History',
    '元に戻す（Ctrl+Z）': 'Undo (Ctrl+Z)', '元に戻す': 'Undo', 'やり直す（Ctrl+Shift+Z）': 'Redo (Ctrl+Shift+Z)', 'やり直す': 'Redo',
    '一時停止（Space）': 'Pause (Space)', '現在のポーズを透過PNGで保存': 'Save the current pose as a transparent PNG',
    'モーションを動画で保存': 'Record the motion as a video', 'アバターのプレビュー': 'Avatar preview', 'アンカー編集（E）': 'Edit anchors (E)',
    'ホイールで拡大、ドラッグで移動。クリックで全体表示（F）': 'Wheel to zoom, drag to pan. Click to fit (F)',
    'カメラ映像のプレビュー': 'Camera preview', 'カメラ映像を隠す': 'Hide camera preview', 'キーボードショートカット（?）': 'Keyboard shortcuts (?)',
    '目、髪、口、レイヤー…': 'Eyes, hair, mouth, layers…',
    'カメラ追従中に、正面を向いて自然な表情で押してください': 'While tracking, face the camera with a relaxed expression and press this',
    'マイク入力（線はノイズゲート）': 'Mic input (the line is the noise gate)', 'OBSのブラウザソースURL': 'OBS browser source URL',
    'このブラウザに保存（Ctrl+S）': 'Save in this browser (Ctrl+S)', '使い方を閉じる': 'Close help', 'ショートカットを閉じる': 'Close shortcuts',
    // status, errors and messages
    'このブラウザではWebGLを使用できません。ハードウェアアクセラレーションを有効にしてください。':
      'WebGL is not available in this browser. Enable hardware acceleration.',
    'すべて自動検出の位置です': 'All anchors are at their detected positions',
    '描画の復旧を待ってから読み込んでください': 'Wait for rendering to recover before loading', '中止': 'Cancel',
    'PSD解析を開始できません（メモリ不足の可能性があります）。localhostで開き直すか、PSDを縮小してください':
      'Cannot start parsing the PSD (possibly out of memory). Reopen via localhost or make the PSD smaller',
    'lib/ag-psd.min.js が未読込です。ZIPを展開してから開く / lib フォルダを index.html と同じ階層に配置してください':
      'lib/ag-psd.min.js is not loaded. Unzip first, and keep the lib folder next to index.html',
    'lib/rigger.js が未読込です。lib フォルダの配置を確認してください': 'lib/rigger.js is not loaded. Check where the lib folder is',
    '読み込みを中止しました': 'Loading cancelled', '拡張子が .psd のファイルを選んでください': 'Choose a file ending in .psd',
    'PSDは128MB以下にしてください': 'The PSD must be 128 MB or smaller', 'ダブルクリックで初期値に戻す': 'Double-click to reset',
    '全パラメータを初期値に戻しました': 'All parameters reset', '先にPSDを読み込んでください': 'Load a PSD first', '書き出し中…': 'Exporting…',
    'このモデルの保存済み調整はありません': 'No saved adjustments for this model', '保存した調整を復元しました': 'Saved adjustments restored',
    'このモデルの調整をブラウザに保存しました': 'Adjustments for this model saved in this browser',
    'ブラウザに保存できません。設定JSONを書き出してください': 'Cannot save in the browser. Export the settings JSON instead',
    '設定JSONを書き出しました': 'Settings JSON exported', '設定JSONは1MB以下にしてください': 'The settings JSON must be 1 MB or smaller',
    'モデルが切り替わりました。設定を選び直してください': 'The model changed. Choose the settings again', '設定を読み込みました': 'Settings loaded',
    '元に戻しました': 'Undone', 'やり直しました': 'Redone', '未保存の変更があります（Ctrl+S）': 'Unsaved changes (Ctrl+S)',
    '再生': 'Play', '一時停止中 — 数値を調整して静止画を保存できます': 'Paused — adjust values and save a still',
    '再生中': 'Playing', 'レイヤー設定を初期化しました': 'Layer settings reset',
    'このブラウザは動画書き出しに対応していません（Chrome / Edge / Firefox を使用してください）':
      'This browser cannot export video (use Chrome, Edge or Firefox)',
    '録画を停止': 'Stop recording', '録画を停止して保存': 'Stop and save recording', '（この形式は透過を保持しません）': ' (this format drops transparency)',
    '録画を中止しました': 'Recording cancelled',
    '一時停止 / 再生': 'Pause / play', '表情プリセット（同じキーで解除）': 'Expression presets (same key clears)',
    '表情プリセットを解除': 'Clear expression preset', 'やり直す（Ctrl+Y も可）': 'Redo (Ctrl+Y also works)',
    '調整をブラウザに保存': 'Save adjustments in the browser', 'アンカー編集モード': 'Anchor editing mode',
    'プレビューを全体表示に戻す': 'Fit the preview', '背景を切り替え': 'Switch background', 'ホイール': 'Wheel',
    'プレビューの拡大・縮小': 'Zoom the preview', 'ドラッグ': 'Drag', '拡大中のプレビューを移動': 'Pan the zoomed preview',
    'ダブルクリック': 'Double-click', 'この一覧を表示': 'Show this list', 'ダイアログ・アンカー編集を閉じる': 'Close dialogs / anchor editing',
    '自動生成': 'generated', 'ドラッグで並べ替え': 'Drag to reorder', '濃さ': 'Opacity', '奥行き': 'Depth',
    '片側だけ見つかりました': 'Found on one side only', '見つかりません': 'Not found',
    '顔（face）': 'Face (face)', '見つからないため顔の位置を推定しています': 'Not found, so the face position is estimated',
    '白目（eyewhite）': 'Eye whites (eyewhite)', '瞳（irides）': 'Irises (irides)', 'まつ毛（eyelash）': 'Lashes (eyelash)',
    '閉じ目（eye_close）': 'Closed eyes (eye_close)', '長い閉じ目（eye_close2）': 'Long closed eyes (eye_close2)',
    '汎用差分を自動配置（「目」の差分バーで調整可）': 'A generic one was placed (adjust with the closed-eye sliders under Eyes)',
    'まぶたの圧縮だけでまばたきします': 'Blinks by squashing the eyelids only',
    '眉（eyebrow）': 'Brows (eyebrow)', '開き口（mouth_open）': 'Open mouth (mouth_open)', '口パクできません': 'No lip sync possible',
    '閉じ口（mouth_close）': 'Closed mouth (mouth_close)',
    '汎用差分を自動配置（「口」のバーで調整可）': 'A generic one was placed (adjust with the sliders under Mouth)',
    'front hair / back hair（前髪・後ろ髪）が見つかりません': 'front hair / back hair not found',
    '顔の中心': 'Face centre', '首の回転軸': 'Neck pivot', '胸': 'Chest', '（ドラッグまたは矢印キーで移動）': ' (drag or use the arrow keys)',
    'アンカー編集中 — 静止したポーズで基準点を調整します': 'Editing anchors — adjust them in a still pose',
    'アンカーを自動検出の位置に戻しました': 'Anchors reset to the detected positions', '（非対応）': ' (not supported)',
    'カメラ準備中…': 'Starting camera…', 'カメラ追従中': 'Camera tracking on', '通常ブラウザからの追跡を待っています': 'Waiting for tracking from the editor browser',
    '記録済み（あなたの自然な表情を基準に判定します）': 'Calibrated (uses your relaxed expression as the reference)',
    '正面を向いて、自然な表情のまま1秒ほどお待ちください…': 'Face the camera with a relaxed expression and hold for about a second…',
    '顔を検出できなかったため記録できませんでした': 'No face detected, so nothing was recorded',
    'キャリブレーションを消去しました': 'Calibration cleared', 'マイク準備中…': 'Starting mic…', 'マイク使用中': 'Mic on',
    'OBS用モデル': 'OBS model', '（start_obs.bat で起動すると表示されます）': ' (shown when started through obs_server.py)',
    'OBS用のURLをコピーしました': 'OBS URL copied', 'URLを選択しました。Ctrl+C でコピーしてください': 'URL selected. Press Ctrl+C to copy',
    'OBS中継サーバーに接続していません。start_obs.bat（python obs_server.py）で開くと、このブラウザで開いたPSD・調整・表情がOBSへ自動で反映されます。':
      'Not connected to the OBS relay server. Open the page through python obs_server.py (start_obs.bat on Windows) to mirror the PSD, adjustments and expressions to OBS.',
    '古い obs_server.py です。表情・モデルの同期には最新版に置き換えてください（顔追跡のみ中継します）。':
      'Outdated obs_server.py. Replace it with the latest version to sync expressions and the model (only face tracking is relayed).',
    'OBS 同期OFF': 'OBS sync off', 'OBS 送信中…': 'OBS sending…', 'OBS 待機中': 'OBS waiting',
    '同期はOFFです。OBSには最後に送った状態が表示されます。': 'Sync is off. OBS shows the last state that was sent.',
    'このモデルを送信済み': 'this model sent', 'モデル送信待ち': 'model not sent yet',
    '（瞳の切り抜きを無効にしました）': ' (iris clipping disabled)', 'PNGを書き出せませんでした': 'Could not export the PNG',
    '描画が一時停止しました。復旧を待っています': 'Rendering paused. Waiting for it to recover', '描画を復旧しました': 'Rendering recovered',
    '描画の復旧に失敗しました。ページを再読み込みしてください': 'Rendering did not recover. Reload the page',
    // devices, recorder, runtime, sync, renderer, worker, rigger
    '顔追跡モデルの読み込みがタイムアウトしました': 'Loading the face tracking model timed out',
    '顔追跡モデルを取得できません': 'Cannot fetch the face tracking model', 'ブラウザのカメラ許可を確認してください': 'Check the browser\'s camera permission',
    '他のアプリがカメラを使用中です': 'Another app is using the camera', 'カメラが見つかりません': 'No camera found',
    'https または localhost で開いてください': 'Open the page over https or localhost', '顔を検出できません': 'No face detected',
    '顔追跡が停止しました。カメラを再度ONにしてください': 'Face tracking stopped. Turn the camera on again',
    'カメラが切断されました': 'Camera disconnected', 'マイクが切断されました': 'Mic disconnected', 'ブラウザのマイク許可を確認してください': 'Check the browser\'s mic permission',
    'WebM（VP9・透過対応）': 'WebM (VP9, transparent)', 'WebM（VP8・透過対応）': 'WebM (VP8, transparent)',
    'MP4（H.264・透過なし）': 'MP4 (H.264, no transparency)', 'MP4（透過なし）': 'MP4 (no transparency)',
    '録画中です': 'Already recording', 'このブラウザは動画書き出しに対応していません': 'This browser cannot export video',
    'このブラウザで使える動画形式がありません': 'No usable video format in this browser', '録画に失敗しました': 'Recording failed', '動画データが空です': 'The video is empty',
    'PSDファイルが短すぎます': 'The PSD file is too short', '対応するPSDファイルではありません（PSBは未対応）': 'Not a supported PSD file (PSB is not supported)',
    'PSDのサイズは一辺16384px・2400万画素以内にしてください': 'The PSD must be at most 16384 px per side and 24 megapixels',
    'PSDをRGB・8bit/チャンネルで保存し直してください': 'Save the PSD again as RGB, 8 bits/channel',
    'アンカー設定が不正です': 'Invalid anchor settings', '対応する設定ファイルではありません': 'Not a supported settings file',
    '別のPSD用の設定です。保存時と同じPSDを読み込んでください': 'These settings are for a different PSD. Load the PSD they were saved with',
    '設定の構造が不正です': 'Invalid settings structure', '自動動作の設定が不正です': 'Invalid automation settings', 'レイヤー設定が不正です': 'Invalid layer settings',
    'OBS用のモデルがまだ送られていません': 'No model has been sent to OBS yet',
    '瞳のマスク用メモリを確保できません。PSDを縮小してください': 'Not enough memory for the iris mask. Make the PSD smaller',
    '描画メモリを確保できません。PSDを縮小してください': 'Not enough rendering memory. Make the PSD smaller',
    'レイヤー構成を確認中…': 'Checking the layers…', '画像を展開中…': 'Decoding images…', 'ノイズを除去中…': 'Removing noise…',
    'パーツ・アンカーを生成中…': 'Building parts and anchors…',
    'PSDのキャンバスサイズが不正です': 'Invalid PSD canvas size', 'キャンバスが大きすぎます（最大2400万画素・一辺16384px）': 'Canvas too large (max 24 megapixels, 16384 px per side)',
    'フォルダの階層が深すぎます': 'Folders nested too deeply', 'レイヤー数が多すぎます（最大1000）': 'Too many layers (max 1000)',
    '画像レイヤーのサイズが不正または過大です': 'An image layer has an invalid or too large size', '画像レイヤーの画素データが不正です': 'An image layer has invalid pixel data',
    'レイヤー画像の合計が大きすぎます（最大9600万画素）': 'Layer images too large in total (max 96 megapixels)',
    '表示可能な画像レイヤーが見つかりません': 'No visible image layers found',
    'リグ解析に必要なメモリが大きすぎます。レイヤー数または解像度を減らしてください': 'Rigging needs too much memory. Reduce the layer count or resolution',
    'キャンバス内に表示可能な画素がありません': 'No visible pixels on the canvas',
    'face レイヤーがありません — キャンバス中央を顔とみなします': 'No face layer — the canvas centre is used as the face',
    '目のアンカーが不完全です（eyewhite/irides を確認）': 'Eye anchors are incomplete (check eyewhite/irides)',
    'mouth_open / mouth_close がありません': 'mouth_open / mouth_close missing',
    '不足する閉じ目を自動配置しました（「目」の差分バーで調整可）': 'Missing closed eyes were generated (adjust with the closed-eye sliders under Eyes)',
    'mouth_close が無いため汎用閉じ口を自動配置しました（「口」のバーで調整可）': 'No mouth_close, so a generic closed mouth was placed (adjust under Mouth)',
  };

  // Text assembled at runtime.
  const RULES = [
    [/^(\d+)か所を手動で調整中$/, '$1 anchor(s) adjusted by hand'],
    [/^(.+?) を読み込み中…$/, 'Loading $1…'],
    [/^(.+?) を読み込みました/, 'Loaded $1'],
    [/^(.+?) が見つかりません（HTTP (\d+)）$/, '$1 not found (HTTP $2)'],
    [/^(.+?) が読み込めていません（ZIP展開・libフォルダの配置を確認）$/, '$1 is not loaded (unzip first and check the lib folder)'],
    [/^この端末の描画サイズ（(\d+)px）を超えています。PSDを縮小してください$/, 'Larger than this device can draw ($1 px). Make the PSD smaller'],
    [/画像パーツがこの端末の上限 (\d+)px を超えています/, 'An image part is larger than this device\'s limit of $1 px'],
    [/（レイヤー構成の違い (\d+) 件は初期値のまま）/, ' ($1 layer(s) differ and keep their defaults)'],
    [/^未分類 → 頭に追従$/, 'Unclassified → follows the head'],
    [/^未分類 → 体に追従$/, 'Unclassified → follows the body'],
    [/^未分類のレイヤー (\d+)件$/, 'Unclassified layers: $1'],
    [/（名前を規約に合わせると動きが付きます）/, ' (rename them to the conventions to animate them)'],
    [/^(\d+)パーツ \/ 揺れもの(\d+)本を自動リグ/, '$1 parts / $2 swaying strands auto-rigged'],
    [/中継サーバーに接続中 · OBS表示 (\d+)件 · /, 'Connected to the relay · OBS viewers: $1 · '],
    [/房(\d+)/g, '$1 strands'],
    [/揺れ(\d+)/g, '$1 swaying'],
    [/ (\d+)房/g, ' $1 strands'],
    [/^(.+)の(濃さ|奥行き)の数値$/, '$1 $2 value'],
    [/^(.+)の(濃さ|奥行き)$/, '$1 $2'],
    [/^(.+)の数値$/, '$1 value'],
    [/^(.+)を表示$/, 'Show $1'],
    [/^(.+)を奥へ$/, 'Move $1 back'],
    [/^(.+)を手前へ$/, 'Move $1 forward'],
    [/^(.+)の詳細$/, '$1 details'],
    [/^空のレイヤー "(.*)" をスキップしました$/, 'Skipped empty layer "$1"'],
    [/^未知のレイヤー名 "(.*)" (.*)に追従させます$/, 'Unknown layer name "$1"; it follows the $2'],
    [/^"?(.*?)" の左右分離に失敗（空レイヤー？）$/, 'Could not split "$1" into left/right (empty layer?)'],
  ];

  // Pieces of assembled messages and short labels (applied longest first).
  const FRAGMENTS = {
    '描画の初期化に失敗しました: ': 'Rendering failed to start: ', 'エラー: ': 'Error: ', '\nノイズ除去: ': '\nNoise removed: ',
    '軽量PSDを保存しました（': 'Saved a lightweight PSD (', 'MB / ノイズ除去+トリム済み）': ' MB, denoised and trimmed)',
    '書き出しエラー: ': 'Export error: ', '調整を復元できません: ': 'Cannot restore adjustments: ',
    '。「調整を保存」で記憶できます': '. Use "Save adjustments" to keep them', '設定を読み込めません: ': 'Cannot load settings: ',
    '動画を書き出しました（': 'Video exported (', 'PNGを書き出しました（': 'PNG exported (', '録画できません: ': 'Cannot record: ',
    '正面の表情を記録しました（': 'Neutral face recorded (', 'フレーム）': ' frames)',
    'カメラを開始できません: ': 'Cannot start the camera: ', 'マイクを開始できません: ': 'Cannot start the mic: ',
    'OBSへモデルを送れません: ': 'Cannot send the model to OBS: ', 'アンカー設定が不正です: ': 'Invalid anchor settings: ',
    '数値設定が不正です: ': 'Invalid value: ', 'README.md を取得できませんでした。': 'Could not fetch README.md. ', 'GitHubで読む': 'Read it on GitHub',
    'OBS ● 表示中 ': 'OBS ● live ', ' 閉じ位置': ' close position', '・透過': ', transparent',
    'px・': ' px, ', '秒・': ' s, ', 'MB）': ' MB)',
    '長い閉じ目': 'Long closed eyes', '閉じ目': 'Closed eyes', '閉じ口': 'Closed mouth', '開き口': 'Open mouth',
    '下半身の服': 'Bottomwear', '上半身の服': 'Topwear', '顔の細部': 'Face detail', '頭の飾り': 'Headwear',
    '腕・手': 'Arms & hands', '首元': 'Neckwear', '耳飾り': 'Earwear', '後ろ髪': 'Back hair', '後髪': 'Back hair', '横髪': 'Side hair',
    '前髪': 'Front hair', 'アホ毛': 'Ahoge', 'まつ毛': 'Lashes', '白目': 'Eye whites', '左目': 'Left eye', '右目': 'Right eye',
    '眼鏡': 'Glasses', '小物': 'Objects', '尻尾': 'Tail', '翼': 'Wings', '靴': 'Footwear', '脚': 'Legs', '首': 'Neck',
    '耳': 'Ears', '顔': 'Face', '鼻': 'Nose', '瞳': 'Irises', '眉': 'Brows', '目': 'Eyes', '口': 'Mouth',
    'モデル未読込': 'no model loaded', 'このモデルを送信済み': 'this model sent', 'モデル送信待ち': 'model not sent yet',
    'レイヤー': ' layers', '濃さ': 'opacity', '奥行き': 'depth',
    '頭': 'head', '体': 'body', '左': 'L', '右': 'R', '秒': ' s',
  };

  const PUNCT = [['（', ' ('], ['）', ')'], ['、', ', '], ['。', '. '], ['・', ', '], ['：', ': '], ['「', '"'], ['」', '"'], ['　', ' '], ['＋', '+'], ['〜', '–'], ['～', '–']];
  const FRAG = Object.entries(FRAGMENTS).sort((a, b) => b[0].length - a[0].length);
  const cache = new Map();

  function core(s) {
    const norm = s.replace(/\s+/g, ' ');
    if (EXACT[norm] !== undefined) return EXACT[norm];
    let t = s;
    for (const [re, to] of RULES) t = t.replace(re, to);
    const n2 = t.replace(/\s+/g, ' ');
    if (EXACT[n2] !== undefined) return EXACT[n2];
    if (JA.test(t)) {
      for (const [ja, en] of Object.entries(EXACT)) if (ja.length > 6 && t.includes(ja)) t = t.split(ja).join(en);
      for (const [ja, en] of FRAG) if (t.includes(ja)) t = t.split(ja).join(en);
      for (const [a, b] of PUNCT) if (t.includes(a)) t = t.split(a).join(b);
      t = t.replace(/ {2,}/g, ' ').replace(/ ([,.)])/g, '$1').replace(/\( /g, '(');
    }
    return t;
  }

  function tr(s) {
    if (!s || !JA.test(s)) return s;
    let out = cache.get(s);
    if (out === undefined) {
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
      out = m[1] + core(m[2]).trim() + m[3];
      if (cache.size > 5000) cache.clear();
      cache.set(s, out);
    }
    return out;
  }

  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'content'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA']);

  function doText(n) { const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  function doAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && JA.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!root.parentNode || !SKIP.has(root.parentNode.nodeName)) doText(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && SKIP.has(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }

  document.documentElement.lang = 'en';
  walk(document.documentElement);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doAttrs(r.target);
      else for (const n of r.addedNodes) walk(n);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // The camera preview draws one message on a canvas.
  const fillText = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { return fillText.call(this, tr(String(text)), ...rest); };

  window.Anime25DTranslate = tr; // for debugging: Anime25DTranslate('目')
})();
