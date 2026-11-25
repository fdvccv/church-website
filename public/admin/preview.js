/* Lightweight live previews for the most-edited collections, styled with the site's tokens. */
(function () {
  if (!window.CMS) return;
  var h = window.h || (window.React && window.React.createElement);
  CMS.registerPreviewStyle(
    "body{font-family:Inter,system-ui,sans-serif;background:#faf7f2;color:#16202c;padding:24px;line-height:1.6}" +
      "h1,h2,h3{font-family:Georgia,serif;font-weight:500}.eyebrow{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#875e14;font-weight:600}" +
      "img{max-width:100%;border-radius:10px}.meta{color:#59616b}.note{background:#f4e7cd;color:#875e14;padding:8px 12px;border-radius:6px;font-size:13px}",
    { raw: true }
  );
  function Card(props) {
    var e = props.entry;
    var get = function (k) { return e.getIn(["data"].concat(k.split("."))); };
    var img = get("image") ? props.getAsset(get("image")) : null;
    return h("article", {},
      h("p", { className: "note" }, get("status") === "draft" ? "Draft: not visible on the live site" : "Published"),
      img ? h("img", { src: img.toString(), alt: "" }) : null,
      h("p", { className: "eyebrow" }, get("category") || get("audience") || get("area") || get("scripture.reference") || ""),
      h("h1", {}, get("title") || get("name")),
      h("p", { className: "meta" }, [get("startDate"), get("startTime"), get("date"), get("location")].filter(Boolean).join(" · ")),
      h("p", {}, get("summary")),
      props.widgetFor("body")
    );
  }
  ["events", "teachings", "ministries", "serving", "outreach"].forEach(function (c) { CMS.registerPreviewTemplate(c, Card); });
})();
