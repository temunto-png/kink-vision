const items = [
  "本サービスは18歳以上を対象としたジョーク・エンターテインメント用途の画像ジェネレーターです。",
  "アップロード画像の利用権限は利用者自身が確認し、第三者の権利を侵害しないものに限ります。",
  "違法、公序良俗違反、誹謗中傷、無断転載にあたる画像や用途での利用を禁止します。",
  "本サービスの結果は娯楽目的であり、内容の真実性・正確性を保証するものではありません。",
  "外部SNSや広告ネットワークの利用時は、各提供者の規約が優先されます。",
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <div className="glass rounded-[32px] p-8 md:p-10">
        <p className="text-sm uppercase tracking-[0.28em] text-orange-200/72">Terms</p>
        <h1 className="mt-3 text-3xl font-bold text-white">利用規約</h1>
        <div className="mt-6 space-y-4 text-sm leading-8 text-orange-50/80">
          {items.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
