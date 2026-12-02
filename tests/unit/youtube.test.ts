import { describe, expect, it } from "vitest";
import { parseFeed, parsePassage, parseTitle, videosToTeachings, type RawVideo } from "@/lib/youtube-parse";

describe("passage parsing (real channel title formats)", () => {
  it.each([
    ["Juan 19:17 - 30", "Juan 19:17-30"],
    ["Juan 20 19 23", "Juan 20:19-23"],
    ["Juan19: 31-37", "Juan 19:31-37"],
    ["Rom: 13:2-7", "Romanos 13:2-7"],
    ["Proverbios 31L: 25 - 31", "Proverbios 31:25-31"],
    ["Filipenses 2;6-8", "Filipenses 2:6-8"],
    ["Nehemías 9:38-10:29", "Nehemías 9:38-10:29"],
    ["1 Tesalonicenses 5:16-19", "1 Tesalonicenses 5:16-19"],
    ["Juan 17 24 26 NBLA", "Juan 17:24-26"],
    ["Lukas 10:38-42", "Lucas 10:38-42"],
    ["Nehemías 7", "Nehemías 7"],
  ])("%s → %s", (input, ref) => {
    expect(parsePassage(input)?.reference).toBe(ref);
  });
  it("returns null without a book", () => {
    expect(parsePassage("Domingo De Bautísmo")).toBeNull();
  });
});

describe("title parsing", () => {
  it("splits title, passage and speaker; drops dates", () => {
    const t = parseTitle('"Vacia: La Tumba Que Lo Cambia Todo"| Juan 20: 1-10 | David Wise');
    expect(t.title).toBe("Vacia: La Tumba Que Lo Cambia Todo");
    expect(t.passage?.reference).toBe("Juan 20:1-10");
    expect(parseTitle("El Poder del Evangelio | Romanos 1:16-17 | 3.5.23").title).toBe("El Poder del Evangelio");
  });
  it("uses the passage as the title when there is none", () => {
    expect(parseTitle("Nehemías 5:1-13 | 04-24-22").title).toBe("Nehemías 5:1-13");
  });
  it("finds a passage inside the title part", () => {
    const t = parseTitle("En Cristo ya tengo aprobacion,por eso vivo con conviccion  Juan 7:1-13 David Wise");
    expect(t.passage?.reference).toBe("Juan 7:1-13");
    expect(t.title).not.toMatch(/Juan 7/);
  });
});

describe("videos → teachings", () => {
  const v = (id: string, title: string, published: string, description = "", playlists: string[] = []): RawVideo => ({ id, title, published, description, playlists });
  it("merges a live service and re-uploads of one message, dated the Sunday, keeping the standalone upload", () => {
    const out = videosToTeachings([
      v("liveVideo01", "La Paz que Cristo nos ofrece | Juan 20 19 23 | V", "2026-11-29T18:00:00Z", "Buenos días familia! Únase a nosotros para nuestro servicio"),
      v("editVideo01", "La Paz que Cristo nos ofrece | Juan 20:19-23 | V", "2026-11-30T18:00:00Z", "¿Quien es verdaderamente tu Rey? | …"),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0]!.date).toBe("2026-11-29");
    expect(out[0]!.youtubeId).toBe("editVideo01");
    expect(out[0]!.series).toBe("evangelio-de-juan");
  });
  it("keeps separate studies of the same passage weeks apart", () => {
    const out = videosToTeachings([
      v("armor000002", "La Armadura de Dios Parte 2 | Efesios 6:10-18", "2024-07-29T00:00:00Z", "", ["Estudio con Rafa"]),
      v("armor000004", "La Armadura de Dios Parte 4 | Efesios 6:10-18", "2024-09-23T00:00:00Z", "", ["Estudio con Rafa"]),
    ]);
    expect(out).toHaveLength(2);
    expect(out.every((t) => t.speaker === "rafa")).toBe(true);
  });
  it("maps playlists to series and recognises speakers", () => {
    const [t] = videosToTeachings([v("nehem000001", "Perfume a Tus Pies | Nehemías 13:10-14 | 1-15-23", "2023-01-16T00:00:00Z", "", ["Nehemías"])]);
    expect(t!.series).toBe("nehemias");
    expect(t!.speaker).toBe("fuente-de-vida");
    expect(videosToTeachings([v("x0000000001", "Consumado Es | Juan 19:17 - 30 | David Wise", "2026-10-25T00:00:00Z")])[0]!.speaker).toBe("david-wise");
  });
  it("writes a Spanish summary when the description is boilerplate", () => {
    const [t] = videosToTeachings([v("x0000000002", "Consumado Es | Juan 19:17 - 30 | David Wise", "2026-10-25T00:00:00Z", "Buenos días familia! Únase a nosotros")]);
    expect(t!.summary).toBe("Mensaje de David Wise sobre Juan 19:17-30.");
  });
});

describe("RSS feed parsing", () => {
  it("reads entries and playlist title", () => {
    const xml = `<feed><yt:playlistId>PL1</yt:playlistId><title>Romanos</title><entry><yt:videoId>abcdefghijk</yt:videoId><title>El Poder del Evangelio | Romanos 1:16-17</title><published>2023-03-06T00:00:00+00:00</published><media:description>Texto &amp; más</media:description></entry></feed>`;
    const f = parseFeed(xml);
    expect(f.playlistTitle).toBe("Romanos");
    expect(f.videos[0]).toMatchObject({ id: "abcdefghijk", playlists: ["Romanos"], description: "Texto & más" });
  });
});
