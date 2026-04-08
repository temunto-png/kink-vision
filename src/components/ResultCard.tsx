import type { KinkProfile } from "@/types";

type Props = {
  dataUrl: string;
  kinkProfile: KinkProfile;
};

export function ResultCard({ dataUrl, kinkProfile }: Props) {
  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-black/20 shadow-2xl">
        <img
          alt="あなたの性癖プロフィール"
          className="mx-auto w-full max-w-[600px]"
          src={dataUrl}
        />
      </div>

      <div className="glass rounded-[28px] p-6">
        <p className="text-sm uppercase tracking-[0.22em] text-orange-200/75">Generated Profile</p>
        <div className="mt-4 space-y-3 text-sm leading-7 text-orange-50/88">
          {kinkProfile.formattedLines.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
