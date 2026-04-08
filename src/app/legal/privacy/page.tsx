const sections = [
  "本サービスでは、アップロード画像を原則としてブラウザ内で処理し、サーバーへ送信しません。",
  "Cookie やローカルストレージは、年齢確認、Cookie 同意状態、広告表示制御、画像セッション復元のために利用されます。",
  "広告ネットワークや分析ツールを導入する場合、第三者Cookieや識別子が使用されることがあります。",
  "利用者はブラウザ設定からCookieやローカルストレージを削除できます。",
  "本ポリシーは必要に応じて更新されることがあります。",
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="glass rounded-[32px] p-8 md:p-10">
        <p className="text-sm uppercase tracking-[0.28em] text-orange-200/72">Privacy</p>
        <h1 className="mt-3 text-3xl font-bold text-white">プライバシーポリシー</h1>
        <div className="mt-6 space-y-4 text-sm leading-8 text-orange-50/80">
          {sections.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
