const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));

const siteData = {
  metaDescription: "Rui's Flight Deck podcast shares aviation stories from the cockpit, hangar, and academy.",
  pageTitle: "Rui's Flight Deck",
  siteName: "Rui's Flight Deck",
  siteDescription: 'Aviation journey from the cockpit, hangar, and academy.',
  signUpLabel: 'Sign Up',
  contactEmail: 'ruisflightdeck@gmail.com',
  contactPhoneNum: '7203006781',
  contactPhoneText: '720 300 6781',
  copyrightYear: new Date().getFullYear(),
  copyrightName: "Rui's Flight Deck",
  logoImage: '/Vodcast Profile Pic (18 x 18 in).png',
  profileImage: '/IMG_3457.webp',
  footerImage: '/IMG_5511.webp',
  contactFormEndpoint: 'https://formspree.io/f/xzdwkkoy',
  feedbackFormEndpoint: 'https://formspree.io/f/xbdbpgwd',
};

const aboutData = {
  pageTitle: "Rui's Flight Deck | About",
  eyebrow: 'About the Host',
  heading: 'Meet the host',
  heroCopy: "Yoo! I'm Ruitong Li, aka Kenney Li, an international student from Chengdu, China. After three years of wandering through the United States and attending three different high schools during my American high school journey, I rediscovered my childhood dream of becoming a pilot. Much of that passion was reignited at my third school, Ben Lippen School, where I was introduced to the on-campus aviation program.",
  profileIntro: "After giving my life to Christ, I began to realize aviation isn't just flying, but rather about our Faith, human connection, and the unique journeys behind every aviator. Most importantly, it is about witnessing God's creation from above. That is why I started Rui's Flight Deck Podcast, a place to explore aviation, Faith, and the unparalleled stories from every corner of the industry.",
  mission: [
    'Share aviation stories that reveal the real people, faith, and purpose behind every flight.',
    'Encourage students, dreamers, pilots, mechanics, and aviation leaders to keep pursuing the calling in front of them.',
    "Build a podcast space where technical excellence, human connection, and God's creation can all be seen from the flight deck.",
    'Exploring aviation cultures from different countries and regions',
  ],
};

const newsSources = [
  {
    name: 'FAA Press Releases',
    url: 'https://www.faa.gov/newsroom/press_releases/rss.xml',
  },
  {
    name: 'AVweb',
    url: 'https://www.avweb.com/feed/',
  },
  {
    name: 'FLYING Magazine',
    url: 'https://www.flyingmag.com/feed/',
  },
];

function pageData(data = {}) {
  return { ...siteData, ...data };
}

function decodeEntities(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(value) {
  return decodeEntities(value).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function getTag(block, tagName) {
  const pattern = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(pattern);
  return match ? decodeEntities(match[1].trim()) : '';
}

function getAttribute(block, tagName, attributeName) {
  const pattern = new RegExp(`<${tagName}[^>]*${attributeName}=["']([^"']+)["'][^>]*>`, 'i');
  const match = block.match(pattern);
  return match ? decodeEntities(match[1].trim()) : '';
}

function getImage(block) {
  const enclosure = getAttribute(block, 'enclosure', 'url');
  const media = getAttribute(block, 'media:content', 'url') || getAttribute(block, 'media:thumbnail', 'url');
  const htmlImage = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  return enclosure || media || (htmlImage ? decodeEntities(htmlImage[1]) : '');
}

function parseFeed(xml, sourceName) {
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];

  return itemMatches.map((item) => {
    const title = stripTags(getTag(item, 'title'));
    const description = stripTags(getTag(item, 'description') || getTag(item, 'summary') || getTag(item, 'content:encoded'));
    const link = stripTags(getTag(item, 'link')) || getAttribute(item, 'link', 'href');
    const date = stripTags(getTag(item, 'pubDate') || getTag(item, 'updated') || getTag(item, 'published'));

    return {
      title,
      description: description.slice(0, 180),
      link,
      date,
      source: sourceName,
      image: getImage(item),
    };
  }).filter((article) => article.title && article.link);
}

app.get('/', (req, res) => {
  res.render('index', pageData({
    heroTitle: "Rui's Flight Deck",
    featuredLaunchHeading: 'Featured Launch',
    featuredLaunchContent: 'Subscribe for episode notifications, launch updates, and the first boarding call when Episode 1 is ready.',
  }));
});

app.get('/about', (req, res) => {
  res.render('about', pageData(aboutData));
});

app.get('/contact', (req, res) => {
  res.render('contact', pageData({
    metaDescription: "Contact Rui's Flight Deck - Send us your inquiries and messages.",
    pageTitle: "Rui's Flight Deck | Contact",
  }));
});

app.get('/feedback', (req, res) => {
  res.render('feedback', pageData({
    metaDescription: "Send feedback to Rui's Flight Deck.",
    pageTitle: "Rui's Flight Deck | Feedback",
  }));
});

app.get('/episodes', (req, res) => {
  res.render('episode', pageData({
    pageTitle: "Rui's Flight Deck | Episodes",
  }));
});

app.get('/coming-soon', (req, res) => {
  res.render('coming-soon', pageData({
    metaDescription: "Latest updates from Rui's Flight Deck on Spotify and YouTube.",
    pageTitle: "Rui's Flight Deck | Latest Feed",
    feedItems: [
      {
        platform: 'Spotify',
        title: 'New episode now available',
        description: "Listen to the latest Rui's Flight Deck episode on Spotify anytime.",
        platformLink: 'https://open.spotify.com/episode/47e4q9Fj15g4u6lSIEQ6ua',
        embedUrl: 'https://open.spotify.com/embed/episode/47e4q9Fj15g4u6lSIEQ6ua',
      },
      {
        platform: 'YouTube',
        title: 'Latest aviation videos',
        description: 'Watch the newest YouTube uploads from The Aviation Story.',
        platformLink: 'https://www.youtube.com/@TheAviationStory-rl',
      },
    ],
  }));
});

app.get('/news', (req, res) => {
  res.render('news', pageData({
    metaDescription: "Aviation news from external RSS sources.",
    pageTitle: "Rui's Flight Deck | Aviation News",
  }));
});

app.get(['/boarding pass', '/boarding%20pass', '/boardingpass'], (req, res) => {
  res.redirect(301, '/boarding-pass');
});

app.get('/boarding-pass', (req, res) => {
  res.render('boarding-pass', pageData({
    metaDescription: "Create a personalized Rui's Flight Deck e-boarding pass.",
    pageTitle: "Rui's Flight Deck | Boarding Pass",
  }));
});

app.get('/api/news', async (req, res) => {
  try {
    const results = await Promise.allSettled(newsSources.map(async (source) => {
      const response = await fetch(source.url, {
        headers: { 'User-Agent': "Rui's Flight Deck news reader" },
      });

      if (!response.ok) {
        throw new Error(`${source.name} returned ${response.status}`);
      }

      return parseFeed(await response.text(), source.name);
    }));

    const articles = results
      .filter((result) => result.status === 'fulfilled')
      .flatMap((result) => result.value)
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 12);

    res.json({ articles });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load aviation news right now.' });
  }
});

app.listen(port, () => {
  console.log(`http://localhost:${port}/`);
});
