const items = [
  "本サービスの生成結果は娯楽目的であり、個人の属性や嗜好を判定するものではありません。",
  "利用者が本サービスの結果を第三者に共有する際の責任は、利用者自身にあります。",
  "本サービスの利用により発生した損害について、運営者は可能な限りの範囲を除き責任を負いません。",
  "外部サービスや広告配信停止、規約変更等により、一部機能が利用できなくなる場合があります。",
];

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="glass rounded-[32px] p-8 md:p-10">
        <p className="text-sm uppercase tracking-[0.28em] text-orange-200/72">Disclaimer</p>
        <h1 className="mt-3 text-3xl font-bold text-white">免責事項</h1>
        <div className="mt-6 space-y-4 text-sm leading-8 text-orange-50/80">
          {items.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
