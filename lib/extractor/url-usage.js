"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIST_URL_USAGE = exports.URL_USAGE = void 0;
exports.withUrlUsage = withUrlUsage;
exports.URL_USAGE = {
    youtube: {
        usage: "Paste a watch / Shorts / youtu.be / Music / live URL, or an 11-character video id.",
        examples: [
            "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
            "https://youtu.be/aqz-KE-bpKQ",
            "https://www.youtube.com/shorts/aqz-KE-bpKQ",
            "aqz-KE-bpKQ",
        ],
    },
    // Batch 0 — embeds
    brightcove: {
        usage: "Paste a Brightcove player page URL (`players.brightcove.net/.../index.html?videoId=…`).",
        examples: [
            "https://players.brightcove.net/ACCOUNT_ID/PLAYER_default/index.html?videoId=VIDEO_ID",
        ],
        notes: "Needs a public player that exposes a playback policy key.",
    },
    jwplatform: {
        usage: "Paste a JW Platform / JW Player media or player URL (8-character media id), or `jwplatform:ID`.",
        examples: [
            "https://cdn.jwplayer.com/v2/media/nPripu9l",
            "https://cdn.jwplayer.com/players/nPripu9l-ALJ3XQCI.js",
            "jwplatform:nPripu9l",
        ],
    },
    wistia: {
        usage: "Paste a Wistia iframe / medias embed URL (10-character media id), or `wistia:ID`.",
        examples: [
            "https://fast.wistia.net/embed/iframe/j38ihh83m5",
            "https://fast.wistia.com/embed/medias/j38ihh83m5",
            "wistia:j38ihh83m5",
        ],
    },
    kaltura: {
        usage: "Paste a Kaltura widget/entry URL, or the pseudo-URL `kaltura:PARTNER_ID:ENTRY_ID`.",
        examples: [
            "kaltura:269692:1_1jc2y3e4",
            "https://www.kaltura.com/index.php/kwidget/wid/_269692/entry_id/1_1jc2y3e4",
        ],
        notes: "Classic Kaltura embed/VOD API only. For IPTV/OTT partners use `kaltura-ott` instead.",
    },
    "kaltura-ott": {
        usage: "Paste a Kaltura OTT pseudo-URL for live channels, EPG listings, or catch-up programs. Built-in presets: `reshet`, `cellcom`.",
        examples: [
            "kaltura-ott:reshet:live:2605018",
            "kaltura-ott:reshet:epg:2605018",
            "kaltura-ott:cellcom:epg:3728",
            "kaltura-ott:reshet:program:333580354",
        ],
        notes: "List channels with `:channels` or `:lineup:{id}`. List EPG with `:epg:{channelId}` (asset id for Reshet, epg channel id for Cellcom). Add `?days=4` for EPG range.",
    },
    cellcom: {
        usage: "Paste a Cellcom TV pseudo-URL: `cellcom:live:{assetId}` or `cellcom:program:{programId}`.",
        examples: ["cellcom:live:803437", "cellcom:program:123456"],
        notes: "Dedicated Cellcom provider (Kaltura OTT partner 3197). List channels with `cellcom:channels`. Optional Force Android TV uses the STB/TV device profile.",
    },
    anvato: {
        usage: "Paste an Anvato MCP pseudo-URL: `anvato:ACCESS_KEY_OR_MCP:NUMERIC_VIDEO_ID`.",
        examples: ["anvato:lin:8032455", "anvato:X8POa4zpGZMmeiq0wqiO8IP5rMqQM9VN:8032455"],
        notes: "Not a public share link — access key / MCP alias is required.",
    },
    theplatform: {
        usage: "Paste a thePlatform link or player media URL (`link.theplatform.com/s/…` or `player.theplatform.com/…`).",
        examples: [
            "https://link.theplatform.com/s/kYEXFC/22d_qsQ6MIRT",
            "http://link.theplatform.com/s/dJ5BDC/e9I_cZgTgIPd",
        ],
    },
    cloudflarestream: {
        usage: "Paste a Cloudflare Stream watch / iframe / customer subdomain URL (32-hex id or signed JWT).",
        examples: [
            "https://watch.cloudflarestream.com/31c9291ab41fac05471db4e73aa11717",
            "https://iframe.videodelivery.net/31c9291ab41fac05471db4e73aa11717",
        ],
    },
    bunnycdn: {
        usage: "Paste a Bunny Stream embed or play URL from `iframe.mediadelivery.net` / `player.mediadelivery.net`.",
        examples: [
            "https://iframe.mediadelivery.net/embed/113933/e73edec1-e381-4c8b-ae73-717a140e0924",
            "https://iframe.mediadelivery.net/play/136145/32e34c4b-0d72-437c-9abb-05e67657da34",
        ],
    },
    bitmovin: {
        usage: "Paste a Bitmovin Streams share or embed URL (`streams.bitmovin.com/{id}`).",
        examples: [
            "https://streams.bitmovin.com/cgl9rh94uvs51rqc8jhg/share",
            "https://streams.bitmovin.com/cqkl1t5giv3lrce7pjbg/embed",
        ],
    },
    voxmedia: {
        usage: "Paste a Vox Media Volume embed URL (`volume.vox-cdn.com/embed/{id}`).",
        examples: ["https://volume.vox-cdn.com/embed/abcdef012"],
        notes: "Site articles on theverge.com etc. are not fully resolved yet — prefer the Volume embed.",
    },
    // Batch 1 — platforms
    vimeo: {
        usage: "Paste a Vimeo watch or player URL (`vimeo.com/{id}` or `player.vimeo.com/video/{id}`).",
        examples: [
            "https://vimeo.com/22439234",
            "https://player.vimeo.com/video/54469442",
        ],
        notes: "Private / password videos need auth; some regions need Cloudflare bypass.",
    },
    twitch: {
        usage: "Paste a Twitch VOD URL (`twitch.tv/videos/{id}` or `/v/{id}`).",
        examples: ["https://www.twitch.tv/videos/11230755"],
        notes: "Live channels and clips are out of scope for this VOD extractor.",
    },
    tiktok: {
        usage: "Paste a TikTok video URL (`tiktok.com/@user/video/{id}` or `/embed/{id}`).",
        examples: ["https://www.tiktok.com/@leenabhushan/video/6748451240264420610"],
        notes: "May fail behind WAF without impersonation / cookies.",
    },
    twitter: {
        usage: "Paste an X / Twitter status URL containing `/status/{id}`.",
        examples: [
            "https://x.com/SpaceX/status/1338404294848479232",
            "https://twitter.com/Twitter/status/1338404294848479232",
        ],
    },
    instagram: {
        usage: "Paste an Instagram post, reel, or IGTV URL (`/p/`, `/reel/`, `/tv/`).",
        examples: [
            "https://www.instagram.com/reel/AbCdEfGhIjK/",
            "https://www.instagram.com/p/AbCdEfGhIjK/",
        ],
        notes: "Anonymous access is often gated — a session cookie via agent helps.",
    },
    facebook: {
        usage: "Paste a Facebook watch or video URL (`/watch/?v=` or `/videos/{id}`).",
        examples: [
            "https://www.facebook.com/watch/?v=3676516585958356",
            "https://www.facebook.com/radiokicksfm/videos/3676516585958356/",
        ],
    },
    reddit: {
        usage: "Paste a Reddit post URL that hosts native video (`…/comments/{id}/…`).",
        examples: ["https://www.reddit.com/r/videos/comments/6rrwyj/that_small_heart_attack/"],
        notes: "Cross-posts and external embeds may not be Reddit-hosted video.",
    },
    soundcloud: {
        usage: "Paste a SoundCloud track URL (`soundcloud.com/{user}/{track}`).",
        examples: ["https://soundcloud.com/forss/flickermood"],
    },
    dailymotion: {
        usage: "Paste a Dailymotion video or `dai.ly` short URL.",
        examples: [
            "https://www.dailymotion.com/video/x5kesuj",
            "https://dai.ly/x5kesuj",
        ],
    },
    bilibili: {
        usage: "Paste a Bilibili video URL (`/video/BV…` or `/video/av…`).",
        examples: [
            "https://www.bilibili.com/video/BV13x41117TL",
            "https://www.bilibili.com/video/av1074402/",
        ],
        notes: "DASH may return separate audio/video streams.",
    },
    // Batch 2 — planned
    bandcamp: {
        usage: "Paste a Bandcamp track URL (`{artist}.bandcamp.com/track/…`).",
        examples: [
            "https://relapsealumni.bandcamp.com/track/hail-to-fire",
            "https://benprunty.bandcamp.com/track/lanius-battle",
        ],
        notes: "Uses the streamable preview (e.g. mp3-128), not paid downloads.",
    },
    rumble: {
        usage: "Paste a Rumble embed (`/embed/v…`) or video page URL (`/v…-slug.html`).",
        examples: [
            "https://rumble.com/embed/v5pv5f",
            "https://rumble.com/vdmum1-moose-the-dog-helps-girls-dig-a-snow-fort.html",
        ],
    },
    kick: {
        usage: "Paste a Kick VOD (`/{channel}/videos/{uuid}`) or clip URL (`?clip=clip_…`).",
        examples: [
            "https://kick.com/xqc/videos/5c697a87-afce-4256-b01f-3c8fe71ef5cb",
            "https://kick.com/destiny?clip=clip_01H9SKET879NE7N9RJRRDS98J3",
        ],
        notes: "May need Cloudflare bypass (enable in Network options).",
    },
    patreon: {
        usage: "Paste a Patreon post URL with a numeric post id (`patreon.com/posts/…`).",
        examples: ["https://www.patreon.com/posts/video-sketchbook-32452882"],
        notes: "Locked / members-only posts need a session cookie via agent.",
    },
    bluesky: {
        usage: "Paste a Bluesky post URL with embedded video (`bsky.app/profile/…/post/…`).",
        examples: [
            "https://bsky.app/profile/mary.my.id/post/3l6zrz6zyl2dr",
            "https://bsky.app/profile/bsky.app/post/3l3vgf77uco2g",
        ],
    },
    bitchute: {
        usage: "Paste a BitChute video or embed URL (`bitchute.com/video/{id}`).",
        examples: [
            "https://www.bitchute.com/video/UGlrF9o9b-Q/",
            "https://www.bitchute.com/video/Yti_j9A-UZ4/",
        ],
    },
    newgrounds: {
        usage: "Paste a Newgrounds portal movie URL (`newgrounds.com/portal/view/{id}`).",
        examples: [
            "https://www.newgrounds.com/portal/view/1",
            "https://www.newgrounds.com/portal/view/297383",
        ],
        notes: "Often blocks datacenter IPs — enable Cloudflare bypass / CycleTLS if you get HTTP 403.",
    },
    ninegag: {
        usage: "Paste a 9GAG gag URL that contains video (`9gag.com/gag/{id}`).",
        examples: ["https://9gag.com/gag/ae5Ag7B", "https://9gag.com/gag/ajgp66G"],
        notes: "Only animated/video posts; still images are rejected.",
    },
    coub: {
        usage: "Paste a Coub view/embed URL (`coub.com/view/{id}`), or `coub:{id}`.",
        examples: ["https://coub.com/view/5u5n1", "coub:5u5n1"],
    },
    peertube: {
        usage: "Paste a PeerTube watch/embed URL from any instance (`/w/{uuid}` or `/videos/watch/{uuid}`), or `peertube:host:uuid`.",
        examples: [
            "https://framatube.org/videos/watch/9c9de5e8-0a1e-484a-b099-e80766180a6d",
            "https://peertube2.cpy.re/w/122d093a-1ede-43bd-bd34-59d2931ffc5e",
        ],
    },
    // Batch 3 — regional
    niconico: {
        usage: "Paste a niconico watch/shorts URL (`nicovideo.jp/watch/sm…` or numeric id).",
        examples: [
            "https://www.nicovideo.jp/watch/sm8628149",
            "https://www.nicovideo.jp/watch/1173108780",
        ],
        notes: "Guest HLS path; premium/PPV/sensitive may need login. Often JP geo.",
    },
    afreecatv: {
        usage: "Paste a Soop / AfreecaTV VOD URL (`vod.sooplive.com/player/{id}`).",
        examples: [
            "https://vod.sooplive.com/player/192805325",
            "https://vod.sooplive.com/PLAYER/STATION/20515605",
        ],
        notes: "Adult / subscriber VODs may require login cookies.",
    },
    naver: {
        usage: "Paste a Naver TV video URL (`tv.naver.com/v/{id}`).",
        examples: ["https://tv.naver.com/v/81652", "https://tv.naver.com/v/67838091"],
    },
    iqiyi: {
        usage: "Paste an iQIYI video page URL ending in `.html`.",
        examples: ["http://www.iqiyi.com/v_19rrojlavg.html"],
        notes: "Free streams only; often China-geo restricted.",
    },
    youku: {
        usage: "Paste a Youku / Tudou watch URL (`v.youku.com/v_show/id_…`), or `youku:{id}`.",
        examples: [
            "http://v.youku.com/v_show/id_XOTUxMzg4NDMy.html",
            "youku:XOTUxMzg4NDMy",
        ],
        notes: "Often China-geo / copyright restricted outside CN.",
    },
    fc2: {
        usage: "Paste an FC2 video URL (`video.fc2.com/.../content/{id}`), or `fc2:{id}`.",
        examples: [
            "https://video.fc2.com/content/20121209FP73fxDx",
            "https://video.fc2.com/en/content/20121103kUan1KHs",
        ],
    },
    weibo: {
        usage: "Paste a Weibo status URL (`weibo.com/{uid}/{mid}` or `m.weibo.cn/status/{id}`).",
        examples: [
            "https://weibo.com/7827771738/N4xlMvjhI",
            "https://m.weibo.cn/status/4189191225395228",
        ],
    },
    xiaohongshu: {
        usage: "Paste a Xiaohongshu (RED) note URL (`/explore/{id}` or `/discovery/item/{id}`).",
        examples: [
            "https://www.xiaohongshu.com/explore/6411cf99000000001300b6d9",
            "https://www.xiaohongshu.com/discovery/item/674051740000000007027a15",
        ],
    },
    vk: {
        usage: "Paste a VK video URL (`vk.com/video{owner}_{id}`).",
        examples: ["https://vk.com/video205387401_165548505"],
        notes: "Some videos need login; anti-bot challenges may block datacenter IPs.",
    },
    odnoklassniki: {
        usage: "Paste an OK.ru / Odnoklassniki video URL (`ok.ru/video/{id}`).",
        examples: ["https://ok.ru/video/20079905452", "http://ok.ru/video/63567059965189"],
    },
    // Batch 4 — audio / podcasts
    audiomack: {
        usage: "Paste an Audiomack song URL (`/song/{artist}/{slug}` or `/{artist}/song/{slug}`).",
        examples: [
            "https://www.audiomack.com/song/roosh-williams/extraordinary",
            "https://audiomack.com/roosh-williams/song/extraordinary",
        ],
    },
    applepodcasts: {
        usage: "Paste an Apple Podcasts episode URL that includes `?i={episodeId}`.",
        examples: [
            "https://podcasts.apple.com/us/podcast/urbana-podcast-724-by-david-penn/id1531349107?i=1000748574256",
        ],
    },
    mixcloud: {
        usage: "Paste a Mixcloud cloudcast URL (`mixcloud.com/{user}/{slug}`).",
        examples: ["https://www.mixcloud.com/dholbach/cryptkeeper/"],
        notes: "Exclusive / geo-locked mixes may require a Mixcloud login.",
    },
    soundgasm: {
        usage: "Paste a Soundgasm track URL (`soundgasm.net/u/{user}/{slug}`).",
        examples: ["https://soundgasm.net/u/ytdl/Piano-sample"],
    },
    acast: {
        usage: "Paste an Acast show episode URL (`shows.acast.com/{show}/episodes/{slug}`).",
        examples: [
            "https://shows.acast.com/sparpodcast/episodes/2.raggarmordet-rosterurdetforflutna",
            "https://embed.acast.com/adambuxton/ep.12-adam-joeschristmaspodcast2015",
        ],
    },
    art19: {
        usage: "Paste an ART19 episode URL or direct `rss.art19.com/episodes/{uuid}.mp3` link.",
        examples: [
            "https://art19.com/shows/scamfluencers/episodes/8319b776-4153-4d22-8630-631f204a03dd",
            "https://rss.art19.com/episodes/5ba1413c-48b8-472b-9cc3-cfd952340bdb.mp3",
        ],
    },
    yandexmusic: {
        usage: "Paste a Yandex Music track URL (`music.yandex.*/album/{album}/track/{id}`).",
        examples: ["https://music.yandex.ru/album/540508/track/4878838"],
        notes: "Captcha / cookie blocks are common outside RU.",
    },
    audius: {
        usage: "Paste an Audius track URL (`audius.co/{artist}/{track}`).",
        examples: ["https://audius.co/voltra/radar-103692"],
    },
    bandlab: {
        usage: "Paste a BandLab track, post, or revision URL.",
        examples: [
            "https://www.bandlab.com/track/04b37e88dba24967b9dac8eb8567ff39_07d7f906fc96ee11b75e000d3a428fff",
        ],
    },
    reverbnation: {
        usage: "Paste a ReverbNation song URL (`…/song/{id}-slug`).",
        examples: ["https://www.reverbnation.com/alkilados/song/16965047-mona-lisa"],
    },
    // Batch 5 — news / broadcasters
    archiveorg: {
        usage: "Paste an Internet Archive details or download URL for a media item.",
        examples: ["https://archive.org/details/item-identifier"],
    },
    bbc: {
        usage: "Paste a BBC iPlayer / Sounds programme URL.",
        examples: ["https://www.bbc.co.uk/iplayer/episode/…"],
        notes: "Often geo-restricted to the UK.",
    },
    ard: {
        usage: "Paste an ARD Mediathek video URL.",
        examples: ["https://www.ardmediathek.de/video/…"],
    },
    arte: {
        usage: "Paste an Arte video URL (`arte.tv/…/videos/…`).",
        examples: ["https://www.arte.tv/en/videos/…"],
    },
    pbs: {
        usage: "Paste a PBS / PBS video URL.",
        examples: ["https://www.pbs.org/video/…"],
    },
    cnn: {
        usage: "Paste a CNN video page URL.",
        examples: ["https://www.cnn.com/videos/…"],
    },
    nbc: {
        usage: "Paste an NBC video / show URL.",
        examples: ["https://www.nbc.com/…/video/…"],
    },
    abc: {
        usage: "Paste an ABC Australia (abc.net.au) news / listen / btn article URL.",
        examples: ["https://www.abc.net.au/news/…/12345678"],
    },
    bloomberg: {
        usage: "Paste a Bloomberg video URL.",
        examples: ["https://www.bloomberg.com/news/videos/…"],
    },
    reuters: {
        usage: "Paste a Reuters video URL.",
        examples: ["https://www.reuters.com/video/…"],
    },
    foxnews: {
        usage: "Paste a Fox News video URL (`foxnews.com/video/{id}`), player URL (`video.foxnews.com/v/{id}`), or an article page with embedded video.",
        examples: [
            "https://www.foxnews.com/video/6328632286112",
            "https://video.foxnews.com/v/6320653836112",
        ],
    },
    youporn: {
        usage: "Paste a YouPorn watch or embed URL (`youporn.com/watch/{id}` or `/embed/{id}`).",
        examples: [
            "https://www.youporn.com/watch/16290308/tinderspecial-trailer1/",
            "https://www.youporn.com/embed/16290308/",
        ],
        notes: "Adult content (18+). Use `POST /api/v1/list` for category/channel id lists.",
    },
    youjizz: {
        usage: "Paste a YouJizz video or embed URL (`youjizz.com/videos/…-{id}.html` or `/videos/embed/{id}`).",
        examples: [
            "https://www.youjizz.com/videos/zeichentrick-1-2189178.html",
            "https://www.youjizz.com/videos/embed/31991001",
        ],
        notes: "Adult content (18+).",
    },
    xnxx: {
        usage: "Paste an XNXX video URL (`xnxx.com/video-{id}/…`) from www or video subdomains.",
        examples: [
            "https://www.xnxx.com/video-55awb78/skyrim_test_video",
            "http://video.xnxx.com/video1135332/lida_naked_funny_actress_5_",
        ],
        notes: "Adult content (18+). Use `POST /api/v1/list` for search/category id lists.",
    },
    xvideos: {
        usage: "Paste an XVideos watch URL (`xvideos.com/video.{id}/…` or `/embedframe/{id}`).",
        examples: [
            "https://www.xvideos.com/video.oopthhhf76d/night_amateur_fuck",
            "https://www.xvideos.com/c/Amateur-65",
        ],
        notes: "Adult content (18+). Use `POST /api/v1/list` for category id lists.",
    },
    famelack: {
        usage: "Paste a Famelack live TV channel URL (`famelack.com/tv/{country|category}/{nanoid}`).",
        examples: [
            "https://famelack.com/tv/us/BTtTvg520N96K8",
            "https://famelack.com/tv/news/KB99Wa2uILCWk1",
        ],
        notes: "Resolves HLS streams from the public data.famelack.com catalog. YouTube-only channels return a YouTube watch URL.",
    },
    ontivi: {
        usage: "Paste an Ontivi live channel page (`ip.ontivi.net/{slug}.html`).",
        examples: [
            "https://ip.ontivi.net/024721-9-kanal-izrail.html",
            "https://ip.ontivi.net/051810-pervyy-kanal.html",
        ],
        notes: "Decodes Playerjs `file` + `kodk`/`kos` into an HLS URL on `s.ontivi.net`. Use listing URLs (`/tv3`) with list API to browse channels.",
    },
    mako: {
        usage: "Paste a Mako pseudo-URL (`mako:k12`) or a `mako-streaming.akamaized.net` HLS playlist URL.",
        examples: [
            "mako:k12",
            "mako:ch24",
            "mako:eretz",
            "https://mako-streaming.akamaized.net/direct/hls/live/2035340/ch24live/index.m3u8",
        ],
        notes: "Channel IDs are discovered from mako.co.il; the MediaBox catalog is used only if site discovery fails. List with `mako:channels`.",
    },
    i24: {
        usage: "Paste an i24NEWS video region page (`video.i24news.tv/r/{region}/page/{id}`), channel player URL, or `i24:hebrew`.",
        examples: [
            "https://video.i24news.tv/r/hebrew/page/6875657dd9a706e53126829d",
            "i24:hebrew",
            "https://video.i24news.tv/player/channel/69b17e029abd89c807678067",
        ],
        notes: "Live HLS from Univtec sections. Discover region page IDs with `https://video.i24news.tv/regions`.",
    },
    aljazeera: {
        usage: "Paste a channel pseudo-URL (`aljazeera:english`), network channel page, live page, or dated article/video URL.",
        examples: [
            "aljazeera:english",
            "https://network.aljazeera.net/en/channels/aljazeera-english",
            "https://www.aljazeera.com/live",
            "https://balkans.aljazeera.net/videos/2021/11/6/pojedini-domovi-u-sarajevu-jos-pod-vodom-mjestanima-se-dostavlja-hrana",
        ],
        notes: "Live streams use Brightcove (English/Mubasher/Documentary) or YouTube (Arabic). Discover channel IDs via `https://network.aljazeera.net/en/channels`.",
    },
    gbnews: {
        usage: "Paste `gbnews:gbn1` / `gbnews:385`, a watch live page, or a Perception `.m3u8?mwk=…` URL.",
        examples: [
            "gbnews:gbn1",
            "gbnews:385",
            "https://www.gbnews.com/watch/live",
            "https://www.gbnews.com/watch/live-2",
        ],
        notes: "Live HLS from Perception.tv Catherine API (`mwk` session token + client params). Discover channels at `https://www.gbnews.com/watch/live`.",
    },
    livenewsnow: {
        usage: "Paste `livenewsnow:foxnews`, a channel page (`/american/…`, `/business/…`, `/featured/…`), or a signed livenewsplay(er) `.m3u8` URL.",
        examples: [
            "livenewsnow:foxnews",
            "livenewsnow:featured/foxnews",
            "https://www.livenewsnow.com/featured/foxnews.html",
            "https://www.livenewsnow.com/american/cnbc.html",
        ],
        notes: "Stream URLs are signed HLS (`token`/`expires`/`sig` or `sec*`/`newz*` query params). Discover IDs via category pages under `/category/american` and `/category/business`.",
    },
    // Batch 6 — hosts / short clips
    googledrive: {
        usage: "Paste a Google Drive file URL (`drive.google.com/file/d/{id}`).",
        examples: ["https://drive.google.com/file/d/FILE_ID/view"],
        notes: "File must be shared for anyone with the link.",
    },
    dropbox: {
        usage: "Paste a Dropbox shared file URL.",
        examples: ["https://www.dropbox.com/s/…/video.mp4"],
    },
    imgur: {
        usage: "Paste an Imgur image/album URL that contains a video or GIFV.",
        examples: ["https://imgur.com/abc1234"],
    },
    redgifs: {
        usage: "Paste a RedGifs watch URL.",
        examples: ["https://www.redgifs.com/watch/…"],
    },
    streamable: {
        usage: "Paste a Streamable URL (`streamable.com/{id}`).",
        examples: ["https://streamable.com/abc123"],
    },
    box: {
        usage: "Paste a Box shared file URL.",
        examples: ["https://app.box.com/s/…"],
    },
    yandexdisk: {
        usage: "Paste a Yandex Disk public link.",
        examples: ["https://disk.yandex.com/d/…"],
    },
    mediafire: {
        usage: "Paste a MediaFire file URL.",
        examples: ["https://www.mediafire.com/file/…/video.mp4"],
    },
    pixeldrain: {
        usage: "Paste a Pixeldrain file URL (`pixeldrain.com/u/{id}`).",
        examples: ["https://pixeldrain.com/u/abc123"],
    },
    streamja: {
        usage: "Paste a Streamja clip URL.",
        examples: ["https://streamja.com/abc12"],
    },
    generic: {
        usage: "Paste any webpage URL. Best-effort scrape of OG video, JSON-LD, and HTML5 media when no dedicated extractor matches.",
        examples: [],
        notes: "Registered last as a catch-all; prefer a named service when available.",
    },
};
/** Listing-page guides for `POST /api/v1/list` (video id enumeration). */
exports.LIST_URL_USAGE = {
    youporn: {
        usage: "Paste a YouPorn browse URL: homepage, category, channel, tag (`porntags/…`), pornstar, or collection listing.",
        examples: [
            "https://www.youporn.com/porntags/milf/",
            "https://www.youporn.com/watch/194740131/",
        ],
        defaultUrl: "https://www.youporn.com/porntags/milf/",
        categoriesDefaultUrl: "https://www.youporn.com/",
        categoriesIndexUrl: "https://www.youporn.com/",
        notes: "Returns numeric video ids and `https://www.youporn.com/watch/{id}/` links. Pagination uses `?page=` (hash fragments like `#1` are ignored).",
    },
    youjizz: {
        usage: "Paste a YouJizz category or newest-clips listing page (`/categories/{slug}-{page}.html`).",
        examples: [
            "https://www.youjizz.com/categories/teen-1.html",
            "https://www.youjizz.com/newest-clips/1.html",
        ],
        notes: "Returns ids parsed from listing tiles. Use `page` in the request body to fetch another page.",
    },
    xnxx: {
        usage: "Paste an XNXX browse URL: homepage, search/tag page (`/search/{term}/`), best, hits, or porn-maker listing.",
        examples: [
            "https://www.xnxx.com/search/amateur/",
            "https://www.xnxx.com/best/",
        ],
        defaultUrl: "https://www.xnxx.com/search/amateur/",
        categoriesDefaultUrl: "https://www.xnxx.com/",
        categoriesIndexUrl: "https://www.xnxx.com/tags",
        notes: "Returns alphanumeric video ids, optional listing thumbnails, and `https://www.xnxx.com/video-{id}/…` links. Pagination uses trailing `/0`, `/1`, … (page 1 has no suffix).",
    },
    xvideos: {
        usage: "Paste an XVideos category URL (`/c/{Name}-{id}`) or the homepage to list video ids.",
        examples: [
            "https://www.xvideos.com/c/Amateur-65",
            "https://www.xvideos.com/c/Asian_Woman-32",
            "https://www.xvideos.com/",
        ],
        defaultUrl: "https://www.xvideos.com/c/Amateur-65",
        categoriesDefaultUrl: "https://www.xvideos.com/",
        categoriesIndexUrl: "https://www.xvideos.com/",
        notes: "Returns alphanumeric video ids (`data-eid`) and `https://www.xvideos.com/video.{id}/…` links. Category pagination uses `/c/{Name}-{id}/{n}` where page 2 is `/1`. Discover categories from the homepage Categories menu.",
    },
    famelack: {
        usage: "Paste a Famelack TV browse URL: `/tv/{country}` (2-letter code) or `/tv/{category}` (e.g. news, sports).",
        examples: [
            "https://famelack.com/tv/us",
            "https://famelack.com/tv/news",
        ],
        defaultUrl: "https://famelack.com/tv/us",
        categoriesDefaultUrl: "https://famelack.com/tv",
        categoriesIndexUrl: "https://famelack.com/tv/categories",
        notes: "Returns channel nanoids and `https://famelack.com/tv/{scope}/{nanoid}` links. Use `listCategories()` or `/api/v1/list-categories` with `/tv` for countries or `/tv/categories` for genres.",
    },
    ontivi: {
        usage: "Paste an Ontivi channel page, or a listing URL (`/tv3` / `/chanel?catgl=1`) to enumerate channels.",
        examples: [
            "https://ip.ontivi.net/024721-9-kanal-izrail.html",
            "https://ip.ontivi.net/tv3",
            "https://ip.ontivi.net/chanel?catgl=1",
        ],
        defaultUrl: "https://ip.ontivi.net/tv3",
        categoriesDefaultUrl: "https://ip.ontivi.net/tv3",
        categoriesIndexUrl: "https://ip.ontivi.net/tv3",
        notes: "Channel pages expose Playerjs `kodk`/`kos`/`file`; the extractor decodes the HLS URL on `s.ontivi.net`. Listing scrapes the channel grid from `/chanel?catgl=1`.",
    },
    mako: {
        usage: "Paste `mako:channels` or `mako:channels:{live|free|extra}` to list channel IDs.",
        examples: ["mako:channels", "mako:channels:live", "mako:channels:free"],
        defaultUrl: "mako:channels",
        categoriesDefaultUrl: "mako:channels",
        categoriesIndexUrl: "mako:channels",
        notes: "Discovers live/linear channels from mako.co.il (`/mako-vod` live rail). MediaBox fallback is used only when site discovery fails.",
    },
    i24: {
        usage: "Paste `https://video.i24news.tv/regions` to list region page IDs, or a region page to list live channel IDs.",
        examples: [
            "https://video.i24news.tv/regions",
            "https://video.i24news.tv/r/hebrew/page/6875657dd9a706e53126829d",
        ],
        defaultUrl: "https://video.i24news.tv/regions",
        categoriesDefaultUrl: "https://video.i24news.tv/regions",
        categoriesIndexUrl: "https://video.i24news.tv/regions",
        notes: "Region listing returns page IDs (`/r/{region}/page/{id}`). Listing a region page returns live channel IDs with `/player/channel/{id}` URLs.",
    },
    aljazeera: {
        usage: "Paste `https://network.aljazeera.net/en/channels` (or `aljazeera:channels`) to list channel IDs.",
        examples: ["https://network.aljazeera.net/en/channels", "aljazeera:channels"],
        defaultUrl: "https://network.aljazeera.net/en/channels",
        categoriesDefaultUrl: "https://network.aljazeera.net/en/channels",
        categoriesIndexUrl: "https://network.aljazeera.net/en/channels",
        notes: "Returns channel slugs such as `aljazeera-english`. Streamable entries use `aljazeera:{id}` extract URLs.",
    },
    gbnews: {
        usage: "Paste `https://www.gbnews.com/watch/live` (or `gbnews:channels`) to list GBN channel IDs (Perception channel id).",
        examples: ["https://www.gbnews.com/watch/live", "gbnews:channels"],
        defaultUrl: "https://www.gbnews.com/watch/live",
        categoriesDefaultUrl: "https://www.gbnews.com/watch/live",
        categoriesIndexUrl: "https://www.gbnews.com/watch/live",
        notes: "Entries include Perception channel id (`id`, e.g. `385`) and slug (`display_id` / `gbnews:gbn1`). Extract with `gbnews:{slug|id}`.",
    },
    livenewsnow: {
        usage: "Omit `url` (or paste `livenewsnow:categories` / site home) to list every channel across american + business. Or paste a single category URL / `livenewsnow:american`.",
        examples: [
            "livenewsnow:categories",
            "https://www.livenewsnow.com/",
            "https://www.livenewsnow.com/category/american",
            "https://www.livenewsnow.com/category/business",
        ],
        // All categories — single-category defaults omit e.g. Fox Business (business).
        defaultUrl: "livenewsnow:categories",
        categoriesDefaultUrl: "https://www.livenewsnow.com/",
        categoriesIndexUrl: "https://www.livenewsnow.com/",
        notes: "Default list merges american + business category archives (including paginated pages). Entries use channel slugs (`display_id`, e.g. `foxnews`, `fox-business-network-fbn`). Extract with `livenewsnow:{slug}` or the channel page URL.",
    },
    "kaltura-ott": {
        usage: "Paste a Kaltura OTT listing pseudo-URL: `:channels`, `:lineup:{id}`, or `:epg:{channelId}?days=4`.",
        examples: [
            "kaltura-ott:reshet:channels",
            "kaltura-ott:reshet:epg:2605018?days=2",
            "kaltura-ott:cellcom:channels",
            "kaltura-ott:cellcom:epg:3728",
        ],
        defaultUrl: "kaltura-ott:reshet:channels",
        categoriesDefaultUrl: "kaltura-ott:reshet:categories",
        categoriesIndexUrl: "kaltura-ott:reshet:categories",
        notes: "Channel list returns live asset ids. EPG list returns program ids suitable for `:program:{id}` extraction. Reshet EPG uses linear asset ids; Cellcom accepts epg channel id (externalIds).",
    },
    cellcom: {
        usage: "Paste `cellcom:channels` (or leave blank) to list Cellcom TV live channel IDs.",
        examples: ["cellcom:channels", "cellcom:categories", "cellcom:epg:3728"],
        defaultUrl: "cellcom:channels",
        categoriesDefaultUrl: "cellcom:categories",
        categoriesIndexUrl: "cellcom:categories",
        notes: "Uses Kaltura OTT partner 3197 (`com.cellcom.cellcomtv`). Check Force Android TV to request the STB/TV lineup instead of the mobile Android profile.",
    },
};
function fallbackUsage(info) {
    return {
        usage: `Paste a URL accepted by the ${info.name} extractor${info.description ? ` (${info.description})` : ""}.`,
        examples: [],
        notes: info.validUrl ? `Matcher: ${info.validUrl}` : undefined,
    };
}
/** Attach urlUsage / examples / notes onto extractor meta. */
function withUrlUsage(info) {
    const guide = exports.URL_USAGE[info.name] || fallbackUsage(info);
    const listGuide = exports.LIST_URL_USAGE[info.name];
    return {
        ...info,
        urlUsage: guide.usage,
        examples: guide.examples,
        notes: guide.notes,
        ...(listGuide || info.listSupported
            ? {
                listSupported: true,
                listUrlUsage: listGuide?.usage,
                listExamples: listGuide?.examples,
                listNotes: listGuide?.notes,
                listDefaultUrl: listGuide?.defaultUrl,
                categoriesDefaultUrl: listGuide?.categoriesDefaultUrl,
                categoriesIndexUrl: listGuide?.categoriesIndexUrl,
            }
            : {}),
    };
}
//# sourceMappingURL=url-usage.js.map