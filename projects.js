/* ALL CLIENT RESULTS LIVE HERE. Edit this file and every page updates, counts included.

   kols: one line per post -> handle  post-id  [views likes reposts replies]
     The four numbers are optional. Example with numbers:
       evokein 2102714737398006127 12.4K 310 85 42
     A line without numbers still shows the post, and is left out of the totals.
   communities: X handles separated by spaces or new lines. Repeats are ignored. */
const STATS_DATE = 'Dec 23, 2026';   // when the numbers were last checked, shown on every page
const PROJECTS = [
{
  id: 'poise-finance', name: 'Poise Finance', x: 'PoiseFinance', logo: 'assets/kol-stats/logo-poise.png',
  about: 'Poise Engine launch on Solana, with community collabs and KOL quote tweets around the reveal.',
  tweet: { id: '2106083669291286971', views: '248.9K', likes: '1.5K', reposts: '1.2K', replies: '930', bookmarks: '120' },
  results: [],
  kols: `
Elon_ethh 2106318247276826937 1,382 34 1 38
_Hassan2003_ 2113636315963302101 1,517 49 0 38
Bashaa2003 2106368645068988612 113 10 0 8
Vega20032 2107084077132374428 908 30 0 23
Kyrgio 2111938442108314006 394 30 6 26
0xbambamy 2106221016183619656 4,521 176 26 249
dayothev1 2107394689582129235 744 22 2 6
Adrianamessina9 2106148733834375617 745 26 17 29
0xhaseebkhan 2113946210604142678 441 32 0 31
Tiger_aspect06 2106090976259543533 5,409 26 0 31
pixonme_ 2106386587630055729 1,766 54 2 14
supraEVM 2106155955561918631 1,434 41 3 25
0xmani 2106103592323334221 1,135 24 1 15
vivekdoteth 2113628761279369527 1,789 38 2 17
IbraTheDabra 2106331151719690468 3,248 73 0 53
uniquesingh__ 2106122252307894272 1,129 57 3 39
WayneL_ 2106090221741965640 3,992 45 0 38
royaaleweb3 2106126694180393286 3,325 74 17 34`,
  communities: `
lakzonevn lumera CoConnect_ TheOtterSideNFT SourceAlpha_ clokiesnft apechurch TBDKitchen RevysBM RaidersLab
Meraki_Web3 WhaleWeb3_ MintedNFTs Sanctuary_Den megadaobr Web3Adventure DOOSINALPHA CelestialLab ameretaverse KratuSinners
ThunderAlpha_ lombradaos CoreNestHQ PerrysOnApe The_PioneerX Ascendkls HorizonDAO_ Zerolabsz lumendao Web3Boreau
W3AB_ covenweb3 PirateAlphaNFT VitalityDAO noxusweb3 Metafrens01 Herosalpha 0xPolyverse sagehivee Lfgecho
tesserafi blupixapp dfam_alpha web3lumex thehuntersalpha getmarkit nftboi_ syndicate_hub joinsyndicate_ apcollective
FNFweb3 HuntersofWeb3 umibot Lilstarrrs sailorsweb3 The_MSlabs retailshrooms sicko_77 inkedbtc Thechillsroom
word4zz_ extontool acrossweb3 AlphaVers3 Brewriders ERCCnft gingerjoygames zaxweb3 HoneyRatDAO aurexxyz
UnifyAlpha_ 0xRememberUs foreverweb3_ emperorjournal_ The_Valley__ CONN3CTIVITY_ scriptkiddiesRH CodecraftGroup NFTSHUB_ LittleGuysWorld
TropadaDrih engagesio surgence_io HabibiAlphaxyz Olympus_web3 Etherealweb3_ VantageNFT_eth QuantumMint_ MobAlphaNFT Channel5_0
CapitalAlphaa ChessyMints Alph4Zer0 luna_groove Nftgeeks__ navigatingweb3_ alpha_frontline Uniquealpha_ elenism g_ated
isotopes doodles NevaFckngTrade cryptogorilla Mana_Web3 no_hoshii Loyal__Hub Kenjiorigins AtlasOnlineWeb3 Dineroxyz
SupremeDao IronAllies_ remi_online_ PacificPodNFT da0ffice AjiClub_ Mattymatrix_ InkBunniesNFT maxiorbit CabalWeb3
HeistDAO ChessDaoo niftyshield ruyuistudios zorpians playmakerdao validators_ PastelAlpha cseersweb surge_alphaa
x_raid_dao forte_nation 0xCerberusXR 1000XHunters Solus_Labs SwordAlpha_ TTAlliance_ sappyseals ExploreOmnia ThePlagueNFT
sealuminati FlorentinesNFT Squishiverse OCBalpha NFTrenaissance_ CaveCorp_xyz frankythefrog YieldFarmRH FROGE69mg AnkhAlpha
WarriorsOfAnkh AstralOrbitt solanasensei undeads FugzOfficial mbmweb3 Trend_DAO LabyrnthCo _EliteVisions_ DegenAlphaxyz
kiichainio BR4ted celestialsLFG 0xRilato NeuraADND NFTFRIENDSALPHA brick_by_bricks beggy1c blksqrmedia OnePercentPH
Monalotls NexaByteAI CryptKingClaws Gh0stsNFT ignite__dao globe_hex daocronos twinklenfts supawcool digital_slops
alliancealphaa ekoweb3 bttrflyvlly sup_foundation Whispers_Web3 wearenovalabs digardonline veritasdao arenaxalpha n_alphadao
ExtraordinalBTC saviorsweb3 ApeironNFT Theinn3rside DECIPH3R_`
},
{
  id: 'vertical', name: 'Vertical', x: 'VerticalPropX', logo: 'assets/kol-stats/logo-vertical.png',
  about: 'Prop firm product launch, with community collabs and KOL quote tweets from launch day on.',
  tweet: { id: '2102069839607062863', views: '136.2K', likes: '1.2K', reposts: '741', replies: '685', bookmarks: '121' },
  resultsTitle: 'After launch',
  results: [['$244M', 'Trading volume, first 10 days'], ['1,158', 'Users in 10 days'], ['$2.49M', 'Funded capital'], ['$5,763', 'Paid out to traders']],
  kols: `
evokein 2102714737398006127 7,295 83 0 67
Adrianamessina9 2102162592558993758 678 14 8 15
uniquesingh__ 2102123479000924358 1,283 67 2 15
ItsNotVffonso 2102865220494676148 297 11 8 15
rohail_2002 2102784880660955567 1,423 43 0 43
soonmource 2102127182835495261 614 22 1 5
erkingzweb3 2102466710645174399 3,041 96 1 110
dayothev1 2102137523023606219 1,196 29 3 16
cypherweb31 2102715369295344060 1,518 87 0 43
saifmr20 2102460163743781024 1,619 55 0 46
meetaminx 2102170567923134466 2,961 32 5 21
Pha_ruq1 2102142928965579061 565 12 0 8
skygecko_ 2102140499083534443 2,933 67 2 79
ABWeb3_ 2102120880654438578 3,379 72 1 75
Vega20032 2102717144345805232 925 21 0 19
Elon_ethh 2102326322261643597 2,008 48 0 41
WayneL_ 2102459448606511177 2,286 122 23 297
Lancaster_eth 2102496169138205059 6,282 64 0 79
XBukkyExplorer 2102353892415529102 2,173 40 4 10
0xbambamy 2102093362777968817 3,122 160 26 220
CaoMinhWeb3 2102930684331585940 621 13 2 8
0xhaseebkhan 2102481808935797217 592 5 0 3
aphkenneth 2102960703183437899 2,707 43 1 26
0xmani 2103110343337857368 1,818 33 0 21
Web3Doc 2103317567343562905 377 5 0 1
hav3rs 2103354271286567252 1,379 13 0 3
_Hassan2003_ 2103649188907278798 2,097 122 0 127
PirzadaWeb3 2104577801991205058 444 6 1 1`,
  communities: `
lakzonevn TropadaDrih aphweb3 crimsonzealgg CabalWeb3 Incurify_Web3 lumera CoConnect_ TheOtterSideNFT SourceAlpha_
apechurch TBDKitchen Sanctuary_Den RaidersLab WhaleWeb3_ MintedNFTs Meraki_Web3 CodecraftGroup The_Valley__ CONN3CTIVITY_
scriptkiddiesRH LittleGuysWorld megadaobr Web3Adventure DOOSINALPHA CelestialLab WSTbyCommit AnkhAlpha TTAlliance_ degentokenbase
WarriorsOfAnkh luna_groove Nftgeeks__ navigatingweb3_ ameretaverse KratuSinners Racerz_eth Uniquealpha_ _EliteVisions_ ThunderAlpha_
PerrysOnApe lombradaos CoreNestHQ The_PioneerX Ascendkls HorizonDAO_ Zerolabsz VitalityDAO lumendao Web3Boreau
W3AB_ covenweb3 PirateAlphaNFT noxusweb3 GemsScope TNC_Alpha NFTFRIENDSALPHA jirasanofficial cerebro_hq zyperlabs
worldofalpha realmintmedia marmsworld Metafrens01 Thegambitz Herosalpha 0xPolyverse Lfgecho tesserafi blupixapp
dfam_alpha elenism g_ated isotopes doodles web3lumex thehuntersalpha NevaFckngTrade getmarkit nftboi_
cryptogorilla hexagonfi syndicate_hub BlowFlyHQ joinsyndicate_ apcollective FNFweb3 HuntersofWeb3 umibot Lilstarrrs
sailorsweb3 Xanderia_realm sagehivee ArenaXAlpha blocktropolis_ searchfi_eth HiddenGEMs_193 0xalphagems BR4ted mbmweb3
Trend_DAO LabyrnthCo Imperial_Alpha_ FunkariNft basedangelsbtc celestialsLFG The_MSlabs retailshrooms sicko_77 inkedbtc
Thechillsroom OlympusPr1me auroweb3hub Olympus_web3 habibialphaxyz Etherealweb3_ MobAlphaNFT VantageNFT_eth QuantumMint_ Channel5_0
CapitalAlphaa ChessyMints Alph4Zer0 word4zz_ extontool acrossweb3 JigenLabs waleswoosh d3lmundos sleepagotchi
PastelAlpha`
},
{
  id: 'nodiens', name: 'Nodiens', x: 'nodiens', logo: 'assets/kol-stats/logo-nodiens.png',
  about: 'Free mint campaign for a market intelligence app covering signals, risk and sentiment.',
  tweet: { id: '2016903924960080260', views: '62.1K', likes: '1.4K', reposts: '332', replies: '516', bookmarks: '47' },
  resultsTitle: 'Campaign results',
  results: [['1K to 16K', 'X followers'], ['100K+', 'Website signups'], ['Sold out', 'NFT collection']],
  kols: `
Kyrgio 2016910677718270442 477 12 0 4
soonmource 2016946895852360004 486 12 0 5
Tiger_aspect06 2016943704746184927 10,636 65 0 55
Lancaster_eth 2016935124651163932 7,266 61 0 87
imho_nft 2016905289379852776 752 33 1 21
LittleJoker9999 2016978149658247270 1,607 44 0 59
meetaminx 2016949708317511935 3,917 67 1 61
0xyigido_ 2016946120640123022 5,766 85 0 89
kesler 2016988400650506247 11,156 88 4 12
guppie2121 2017226289799651765 347 21 11 20
iagosnews 2016936194865586267 2,819 76 0 81
Falconthe21 2016916410170298448 2,191 68 2 53
uniquesingh__ 2016947362984346007 1,558 93 0 90
minstrell_ 2017323708570865746 2,363 79 0 78
saifmr20 2017554332699533417 1,770 95 0 70
0xbambamy 2017566075873812517 9,114 160 8 113
skygecko_ 2018346819021873347 2,049 76 0 86
XBukkyExplorer 2017902551836811557 1,745 28 2 23
Pha_ruq1 2018457180887023655 455 15 1 4
VitoApH 2018746464319504883 5,706 28 4 16
babygirljasz1 2017658924632080864 2,273 44 1 15
ForzaNft 2019082844543345059 270 10 0 7
BrOnChain 2019833388748747024 678 19 1 5
Totinhiiio 2019509148900307299 1,321 15 4 13
ARA_onX 2019118285590007848 510 13 0 5
what3verman 2019152225386332647 813 32 1 21
bTuNFT 2019133395259863446 1,032 29 0 32
trappwurld 2019120286189383733 3,826 72 2 23
erkingzweb3 2021294016621379987 1,521 65 0 82
degen_pizza 2021305650513395768 1,319 28 0 30
rohail_2002 2021268557338902899 740 16 0 8
InfinityGlock99 2021585387416854994 2,118 35 1 26
dayothev1 2022035129326018756 1,725 51 2 55
king_tegg 2024218756470493365 2,635 58 0 54
billylwy22 2024176329982431400 287 35 0 24
Vega20032 2024198248601415689 966 40 0 27
Isaacbuilds_ 2024458594251325477 1,830 51 7 48
egyptk6 2024741465042407538 13,130 62 2 33
akagami58 2025139207795020165 2,031 72 1 47
sarang_tegg 2025484476600746417 1,730 66 0 90
Amordeev 2024155015275798958 8,553 43 4 17
IbraTheDabra 2025122504289693829 1,582 58 0 34
Ayo_Babt 2025184823187283986 716 42 6 24
LissaNFT2021 2024457352418853004 2,825 115 71 125
eth_falco 2028873968065933651 812 30 0 27
_Hassan2003_ 2028988505091617119 177 6 0 2
MubarakAbd73376 2029210935320105139 607 26 8 15
OzzyChina 2028917094272614777 2,636 30 0 32
MookieNFT 2028492671266812043 22,830 141 3 55`,
  communities: `
BoisAlpha RaidersLab 1000xHunters Lombrajr SailorsWeb3 PerrysOnApe JigenLabs 1MinuteWeb3 Intels_Official truthlabx
PirateAlphaNFT W3AB_ Web3Boreau alpha_frontline MofuMofuMC TheGorillaLabs searchfi_eth HiddenGEMs_193 Jer_NFTworld L3E7_Official
apcollective CelestialLab TropadaDrih Nftgeeks__ ordinaleggs niftyshield TheHuntersAlpha DFAM_Alpha zone_web3 syndicate_hub
HuntersofWeb3 web3lumex WhaleWeb3_ ZooVerseNFT UnifyAlpha_ AstroSocietys 0xRememberUs SourceAlpha_ aphweb3 MintedNFTs
Vybz_Gr megadaobr AjiClub_ Mintify umibot archivealpha_ Nexus_Web3_ LegacyWeb3io gamefi_cc playgoatgaming
XCircle1314 RoyaleWeb3 MortalCK tbdkitchen AlphaBlocksNFT SNSAlpha guacsgarden foreverweb3_ FunkariNft w3alpha_
AETHERNALverse surgence_io engagesio doosinalpha CONN3CTIVITY thecircle_eth The_Valley HAPEsocial XBorgHQ exclusible
JirasanOfficial cerebro_hq worldofalpha NFTFRIENDSALPHA _EliteVisions_ Mittaria_Origin qiibeefdn Dineroxyz ssheyiistation agentxweb3
Crest_Syndicate AlphaVers3 Persona_Journey nftftc 0xCerberusXR TNC_Alpha NFTSHUB_ Trend_DAO MBMweb3 TheApeList_
AlphabotApp TheVaultx inkedbtc BigoDAOWeb3 Hexagonfi Orbyt_off FugzOfficial TTAlliance_ BR4ted akidcalledbeast
The_MSlabs youmio_ai getmoni_io GameTheoryWeb3 TDS_discord 0xAlphaGEMs azragames GemsScope Imaginary_Ones isotopes
celestialsLFG Houseofcards_io Mattymatrix_ memeland xSpiderSensei SaviorsWeb3 Creators_Nexus N7Tribe word4zz_ jpegcommunity
swoptoky DegenAlphaxyz Monalotls NexaByteAI PlaySpaceRush SAGEHIVEE Dres_Empire TEGG939 brainboxintel Kuroki_NFT
Olympus_web3 WarriorsOfAnkh AnkhAlpha nkdemons gamefi_gees RuyuiStudios communityofcore hubxyz quirkiesnft CabalWeb3
ZaxWeb3 Element_Market LuckyGo_io uniquealpha_ clokiesnft ExtraordinalBTC natesonchain Metafrens01 IronAllies_ TheUpdatesHub
Spudlingsbtc rekt_gang battlederbygame kiichainio CSpaceOfficial Imperial_Alpha_ am_n3twork V3LCOR3 tr4ggg Mana_Web3
ninjasquadnft LabyrnthCo UnderdogsCity KGeN_IO Fluxio_ africanadao habibialphaxyz uprising_labs Elixir_HQ ViriyaWeb3
torchct PudgyAlpha mypethooligan Llamaverse_ OlympusPr1me auroweb3hub sup_foundation bleverxyz capital_avc econstellation
GeezOnApe DreamilioMaker insightblitz_io jupisjmj FNFweb3 CoreNestHQ The_PioneerX MobAlphaNFT ThunderAlpha_ zerion
Deadfellaz playshutdown elysian_nexus_ superp_xyz Brewriders Jerryalphanft luna_groove ERCCnft airmoneydegn digifineart
pretrillions bambilands InvsbleFriends chainZilla_ GrinGang_ StationShibuya Thechillsroom meraki_web3 DaoLotr GroupOFwhales
aether_ca monadverse FogoNFT PytheniansNFT BITMEN_ ApeironNFT MiratashiNFT Richalliance_ Lilstarrrs dsuperrboy
GuarEmperor DTRXBT ppuffins moca_network chameleontravel neuraadnd waleswoosh Vanguardabs Seedify_Gaming SeedworldMeta`
},
{
  id: 'no-sell-dao', name: 'No Sell DAO', x: 'noselldao', logo: 'assets/kol-stats/logo-noselldao.png',
  about: 'Launch campaign for the No Sell DAO arcade, with community collabs and KOL quote tweets.',
  tweet: { id: '2120929858582892803', views: '17.3K', likes: '378', reposts: '127', replies: '497', bookmarks: '17' },
  results: [],
  kols: `
0xhaseebkhan 2121009694533701757 585 24 0 29
hav3rs 2120948547432419609 847 9 0 5
Adrianamessina9 2120976487390261647 467 24 18 26
ogi_eth 2121332324147360222 3,958 86 9 66
_Hassan2003_ 2121486886762164513 1,538 63 0 54
Vega20032 2121529593966498042 947 62 0 46
rohail_2002 2121604320865218590 1,603 66 0 40
cypherweb31 2121163658919137782 1,928 120 0 155
bTuNFT 2121236644858630648 876 16 2 22
saifmr20 2121651522987848146 1,588 56 1 25`,
  communities: `
surge_alphaa lombradaos Ascendkls AlphaVers3 ttalliance_ penni_crypto megadaobr syndicate_hub DFAM_Alpha web3lumex
thehuntersalpha TropadaDrih Nftgeeks__ luna_groove ameretaverse 1000XHunters Solus_Labs lakzonevn UnifyAlpha_ emperorjournal_
Mattymatrix_ NiftyShield Metafrens01 KratuSinners Hexagonfi habibialphaxyz Web3Boreau W3AB_ TNC_Alpha foreverweb3_`
}
];

/* Turns the lists above into rows, drops repeats and reads each post's date from its id. */
const toNumber = s => parseFloat(s.replace(/,/g, '')) * ({ K: 1e3, M: 1e6 }[s.slice(-1).toUpperCase()] || 1);
const shortNumber = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : Math.round(n).toLocaleString('en-US');
for (const p of PROJECTS) {
  p.kols = p.kols.trim().split('\n').map(line => {
    const [h, id, ...s] = line.trim().split(/\s+/);
    return { h, id, stats: s.length === 4 ? s : null, date: new Date(Number(BigInt(id) >> 22n) + 1288834974657) };
  });
  p.withStats = p.kols.filter(k => k.stats);
  p.totals = [0, 1, 2, 3].map(i => p.withStats.reduce((n, k) => n + toNumber(k.stats[i]), 0));   // views, likes, reposts, replies
  const seen = new Set();
  p.communities = p.communities.trim().split(/\s+/).filter(h => { const k = h.toLowerCase(); return !seen.has(k) && seen.add(k); });
  p.tweet.date = new Date(Number(BigInt(p.tweet.id) >> 22n) + 1288834974657);
}
