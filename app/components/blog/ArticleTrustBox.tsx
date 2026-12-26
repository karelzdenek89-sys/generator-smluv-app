interface ArticleTrustBoxProps {
  generatorSuitable: string;
  lawyerSuitable: string;
  labels?: {
    eyebrow?: string;
    generatorTitle?: string;
    lawyerTitle?: string;
  };
}

export default function ArticleTrustBox({
  generatorSuitable,
  lawyerSuitable,
  labels,
}: ArticleTrustBoxProps) {
  return (
    <section className="post-end post-scope">
      <h2>{labels?.eyebrow ?? 'Kdy služba dává smysl'}</h2>
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 text-base md:grid-cols-2">
        <div>
          <h3 className="text-base">{labels?.generatorTitle ?? 'Vhodné pro standardní situaci'}</h3>
          <p className="mt-2">{generatorSuitable}</p>
        </div>
        <div>
          <h3 className="text-base">{labels?.lawyerTitle ?? 'Kdy už zvolit advokáta'}</h3>
          <p className="mt-2">{lawyerSuitable}</p>
        </div>
      </div>
    </section>
  );
}
