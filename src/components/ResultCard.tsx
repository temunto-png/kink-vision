type Props = {
  dataUrl: string;
};

export function ResultCard({ dataUrl }: Props) {
  return (
    <section>
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-black/20 shadow-2xl">
        <img
          alt="あなたの性癖プロフィール"
          className="mx-auto w-full max-w-[600px]"
          src={dataUrl}
        />
      </div>
    </section>
  );
}
