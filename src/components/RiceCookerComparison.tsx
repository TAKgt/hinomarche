const models = [
  { maker: "象印", model: "NW-VJ10", capacity: "5.5合", heating: "IH", origin: "日本" },
  { maker: "タイガー魔法瓶", model: "JPK-S100", capacity: "5.5合", heating: "圧力IH", origin: "日本" },
  { maker: "象印", model: "NW-VJ18", capacity: "1升（10合）", heating: "IH", origin: "日本" },
];

export function RiceCookerComparison() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-8" aria-labelledby="rice-cooker-models">
      <h2 id="rice-cooker-models" className="font-mincho text-2xl font-semibold">
        日本製の電気炊飯器を型番で比較
      </h2>
      <p className="mt-3 leading-relaxed">
        5.5合炊きなら、象印のNW-VJ10はIH、タイガーのJPK-S100は圧力IHです。
        一度に1升炊きたい場合は象印のNW-VJ18が候補になります。
        いずれもメーカーが製品の生産国を「日本」と記載している機種です。
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">メーカー公表の型番別仕様</caption>
          <thead className="border-b border-line">
            <tr>
              {["メーカー・型番", "白米の最大炊飯量", "加熱方式", "本体の生産国"].map((label) => (
                <th key={label} scope="col" className="p-2">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {models.map(({ maker, model, capacity, heating, origin }) => (
              <tr key={model} className="border-b border-line">
                <th scope="row" className="p-2">
                  <span className="block text-xs font-normal text-sumi-soft">{maker}</span>
                  <span className="whitespace-nowrap">{model}</span>
                </th>
                <td className="p-2">{capacity}</td>
                <td className="p-2">{heating}</td>
                <td className="p-2">{origin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-sumi-soft">
        公式情報（2026年11月28日確認）：
        <a className="underline" href="https://www.zojirushi.co.jp/toiawase/manual/nwvj10-nwvj18/">象印の生産国表示</a>・
        <a className="underline" href="https://www.zojirushi.co.jp/syohin/rice/ricecooker/nw-vj/">象印の容量・加熱方式</a>・
        <a className="underline" href="https://www.tiger-corporation.com/ja/jpn/static/product/ricecooker/JPK-S.html">タイガー魔法瓶の製品仕様</a>
      </p>
    </section>
  );
}
