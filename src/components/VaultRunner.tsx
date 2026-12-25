import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- GAME CONFIG & CONSTANTS ---
const GRID_SIZE = 15;
const TOTAL_LEVELS = 5;
const GEORGIAN_MONO_FONT = `'JetBrains Mono', 'Noto Sans Georgian', 'BPG Nino Mtavruli', 'Segoe UI Mono', 'DejaVu Sans Mono', 'Menlo', 'Consolas', 'Courier New', monospace, sans-serif`;

type CharacterClass = 'Mage' | 'Fighter' | 'Rogue' | 'Rene' | 'Sandro' | 'Bebia';
type GameState = 'START' | 'SELECT_CHARACTER' | 'PLAYING' | 'VICTORY' | 'DEFEAT';
type Language = 'en' | 'ka';

const TRANSLATIONS = {
  en: {
    backToHome: '← Back to Home',
    title: 'VAULT RUNNER',
    subtitle: 'Select your operative. Reach Level 5 to escape.',
    fighter: 'Sopo (Fighter)',
    mage: 'Mage',
    rogue: 'Rogue',
    rene: 'რენე (Rene)',
    sandro: 'სანდრო (Sandro)',
    bebia: 'ბებია (Bebia)',
    congrats: 'CONGRATULATIONS',
    victoryDesc: 'You successfully ran the Vault and survived with your life.',
    goldCollected: 'Gold Pieces Collected',
    monstersKilled: 'Monsters Defeated',
    finalScore: 'Final Score',
    runAgain: 'Run Again',
    youDied: 'YOU DIED',
    deathDesc: '"Your death has been recorded as another victory for the Vault"',
    levelReached: 'Level Reached',
    tryAgain: 'Try Again',
    level: 'Level',
    hp: 'HP',
    atk: 'ATK',
    def: 'DEF',
    weapon: 'Weapon',
    range: 'Range',
    score: 'Score',
    goldPieces: 'Gold Pieces',
    monstersKilledSidebar: 'Monsters Killed',
    restartGame: 'Restart',
    restartGameSidebar: 'Restart Game',
    controlsHint: 'Use Arrow keys or WASD to step/melee. Click an enemy or press Space/F to shoot. Press U/B/G/P for Ultimate. Press C to Auto-Collect Items.',
    moveStick: 'MOVE STICK',
    fire: 'FIRE',
    shootNearest: 'SHOOT NEAREST',
    bebiaUltimate: '🇬🇪 Bebia Ultimate',
    bebiaActive: '🔥 Georgia Fire!',
    sopoUltimate: '💍 Proposal Ultimate',
    sopoActive: '❤️ Proposing...',
    irinkaUltimate: '📸 Camera Flash',
    irinkaActive: '📸 Flashing...',
    christineUltimate: '📖 Chapter Storm',
    christineActive: '⚡ Storming...',
    reneUltimate: '🦊 Fox Dash',
    reneActive: '🦊 Dashing...',
    sandroUltimate: '🛡️ Khevsurian Phalanx',
    sandroActive: '🛡️ Shockwave!',
    arcaneExpiredLog: '📖 Christine\'s Chapter Storm ATK boost has faded.',
    evasionExpiredLog: '🦊 Rene\'s Fox Dash evasion & guaranteed crits have worn off.',
    phalanxExpiredLog: '🛡️ Sandro\'s Khevsurian Phalanx shield has faded.',
    foxCritLog: (dmg: number) => `🦊⚡ FOX CRIT! Backstab critical strike for ${dmg} DMG!`,
    foxEvadeLog: '🦊 Fox Evasion! Effortlessly dodged the enemy strike!',
    enemyStunnedSkipLog: '💫 Enemy is blinded/stunned and cannot strike back!',
    autoCollectGold: '💰 Auto-Collect All Items (C)',
    autoCollecting: '🏃 Collecting All Items & Moving to Exit...',
    noGoldToCollect: 'No items left to collect and already next to exit.',
    noGoldReachable: 'Remaining items or exit are blocked or unreachable.',
    autoCollectDone: (count: number, pts: number) => count > 0 ? `✨ Auto-collected ${count} items (+${pts} pts) and moved next to exit stairs (S)!` : '✨ Positioned next to exit stairs (S).',
    autoCollectInterrupted: '⚠️ Auto-collect stopped: Enemy blocking path.',
    borjomiTitle: 'Borjomi Mineral Water',
    borjomiDesc: 'Legendary Georgian Mineral Water',
    borjomiStats: 'Restores HP: 100% Full Health',
    borjomiExtra: 'Step here to drink and restore full vitality (+15 pts)',
    borjomiDrankLog: (hp: number) => `🍾 Refreshing Borjomi Mineral Water! HP fully restored to ${hp}! (+15 pts)`,
    churchkhelaTitle: 'Churchkhela Power Shield',
    churchkhelaDesc: "Warrior's Sweet Energy Shield",
    churchkhelaStats: 'Armor Boost: +8 DEF (15 Turns)',
    churchkhelaExtra: 'Step here to fortify defenses against monster attacks (+15 pts)',
    churchkhelaEatenLog: (turns: number) => `🍇 Sweet Churchkhela powerup! Gained +8 DEF Shield Armor for ${turns} turns! (+15 pts)`,
    shieldExpiredLog: '🍇 Churchkhela shield energy has worn off.',
    shield: 'Shield',
    khinkaliTitle: 'Khinkali Feast',
    khinkaliDesc: 'Steaming Georgian Power Dumplings',
    khinkaliStats: '+8 ATK & Double-Shot Ranged (10 Turns)',
    khinkaliExtra: 'Step here to feast for blazing power & double-shot volleys (+15 pts)',
    khinkaliEatenLog: (turns: number) => `🥟 Khinkali Feast! Gained +8 ATK & Double-Shot for ${turns} turns! (+15 pts)`,
    khinkaliExpiredLog: '🥟 Khinkali Feast boost has worn off.',
    khinkaliDoubleShotLog: (dmg: number, crit: boolean) => crit ? `🥟🍷 DOUBLE-SHOT SUPRA CRIT! Second hit blasts enemy for ${dmg} DMG!` : `🥟 Khinkali Double-Shot hits again for ${dmg} DMG!`,
    saperaviTitle: 'Qvevri Saperavi',
    saperaviDesc: 'Bold Clay-Aged Supra Wine',
    saperaviStats: '65% 2x Crit & Instant Bonus Turn | -2 DEF (8 Turns)',
    saperaviExtra: 'Risk/reward Supra Boost: free turn & massive crits, -2 DEF (+20 pts)',
    saperaviDrankLog: (turns: number) => `🍷 Gaumarjos! Qvevri Saperavi Supra Boost: Instant Bonus Turn + 65% 2x Crit (-2 DEF) for ${turns} turns! (+20 pts)`,
    saperaviExpiredLog: '🍷 Qvevri Saperavi Supra Boost has worn off.',
    supraCritLog: (dmg: number) => `🍷⚡ SUPRA CRIT! Devastating 2x critical strike for ${dmg} DMG!`,
    sopoProposesLog: "💍 Sopo drops to one knee and proposes to Dominick!",
    sopoVanquishLog: "😭 The love-struck enemies fall to their knees in despair as Sopo vanquishes them!",
    sopoProclamation: "Sopo is unmatched in Beauty or Battle!",
    sopoProclamationSubtitle1: "Dominick, you are my greatest adventure",
    sopoProclamationSubtitle2: "and proposing to you my most glorious victory",
    georgiaDefendedScroll: "Thank you for defending Georgia against the Invaders.",
    replayAnthemBtn: "🎵 Replay 8-Bit Anthem",
    pauseAnthemBtn: "⏸️ Pause Anthem",
    // Logs
    welcomeLog: 'Welcome to the Vault. Find the stairs (S) to descend.',
    enterLog: 'You enter the cold depths of the Vault.',
    ambushLog: (dmg: number) => `An enemy ambushes you for ${dmg} DMG!`,
    hitLog: (dmg: number) => `You hit enemy for ${dmg} DMG.`,
    enemyDefeatedLog: 'Enemy defeated! (+20 pts)',
    enemyStrikeLog: (dmg: number) => `Enemy strikes you for ${dmg} DMG.`,
    bossSpawnLog: "⚠️ WARNING: The Vault Warlord has appeared!",
    bossHitLog: (dmg: number) => `You strike the Vault Warlord for ${dmg} DMG!`,
    bossStrikeLog: (dmg: number) => `👹 The Vault Warlord strikes you with crushing force for ${dmg} DMG!`,
    bossDefeatedLog: "🏆 The Vault Warlord has fallen! (+100 pts) The exit portal is now open!",
    bossExitSealedLog: "🚪 The exit portal is sealed! Defeat the Vault Warlord to escape!",
    goldCollectedLog: (val: number) => `You collected a gold piece! (+${val} pts)`,
    descendLog: (lvl: number) => `Descended to level ${lvl}. Danger grows.`,
    losBlockedLog: 'Line of sight to enemy is blocked by a wall!',
    fireWeaponLog: (weapon: string, dmg: number) => `You fire ${weapon} at enemy for ${dmg} DMG.`,
    noTargetsLog: 'No targets in line of sight.',
    secretRoomDiscoveredLog: '🗝️ SECRET CHAMBER UNCOVERED! The cracked wall crumbled, revealing a hidden vault cache! (+50 pts)',
    crackedWallTitle: 'Cracked Stone Wall',
    crackedWallSubtitle: 'Fragile Secret Passage',
    crackedWallStats: 'Condition: Cracked & Hollow',
    crackedWallExtra: 'Blast with ranged weapon or hit to reveal hidden chamber!',
    // Weapons
    throwingAxe: 'Throwing Axe',
    recurveBow: 'Recurve Bow',
    georgianSaber: 'Georgian Saber',
    khevsurianSword: 'Khevsurian Sword',
    khachapuri: 'Khachapuri',
    magicBolt: 'Magic Bolt',
    infinity: '∞',
    // High Scores & Personal Bests
    allTimeHighScore: 'All-Time High Score',
    personalBest: 'Personal Best',
    deepestFloor: 'Deepest Floor',
    totalVictories: 'Total Victories',
    totalRuns: 'Total Runs',
    newHighScoreBanner: '🎉 NEW ALL-TIME HIGH SCORE! 🎉',
    newClassRecordBanner: '⭐ NEW CLASS RECORD! ⭐',
    bestLabel: 'Best',
    recentRuns: 'Recent Runs',
    viewRunHistory: '📜 Run History',
    hideRunHistory: '✖ Close History',
    noRecordsYet: 'No runs recorded yet. Venture into the Vault!',
    resetRecords: 'Reset Records',
    confirmReset: 'Are you sure you want to reset all high scores and run history?',
    victoryBadge: 'VICTORY',
    defeatBadge: 'DEFEAT',
    floorReachedBadge: 'Floor',
    allTimeBestComparison: 'All-Time Best',
    classBestComparison: 'Class Best',
    // Secret Room & Bonus Vault
    secretPortalTitle: 'Secret Rift Portal',
    secretPortalSubtitle: 'Mystical Dungeon Rift',
    secretPortalStats: 'Destination: Secret Treasure Vault',
    secretPortalExtra: 'Step here to enter secret bonus level!',
    secretPortalEnterLog: '🌀 WHOOSH! You stepped into the mystical rift and transported to the Secret Treasure Vault! (+50 pts)',
    secretPortalReturnLog: (lvl: number) => `🌀 You stepped through the return rift and emerged safely back on Floor ${lvl}!`,
    secretVaultTitle: 'Secret Treasure Vault',
    secretVaultObjective: '🗝️ SECRET TREASURE VAULT — Gather random prizes & step into the return portal!',
    secretVaultReturnPortal: 'Return Portal',
    secretVaultReturnSubtitle: 'Returns to current floor'
  },
  ka: {
    backToHome: '← მთავარზე დაბრუნება',
    title: 'ვაულტ რანერი',
    subtitle: 'აირჩიეთ თქვენი ოპერატივი. გასაქცევად მიაღწიეთ მე-5 დონეს.',
    fighter: 'სოფო (Sopo)',
    mage: 'ქრისტინე (Christine)',
    rogue: 'ირინკა (Irinka)',
    rene: 'რენე (Rene)',
    sandro: 'სანდრო (Sandro)',
    bebia: 'ბებია (Bebia)',
    congrats: 'გილოცავთ',
    victoryDesc: 'თქვენ წარმატებით გაიარეთ ვაულტი და გადარჩით.',
    goldCollected: 'შეგროვებული ოქრო',
    monstersKilled: 'დამარცხებული მონსტრები',
    finalScore: 'საბოლოო ქულა',
    runAgain: 'თავიდან დაწყება',
    youDied: 'თქვენ გარდაიცვალეთ',
    deathDesc: '"თქვენი სიკვდილი ჩაიწერა როგორც ვაულტის კიდევ ერთი გამარჯვება"',
    levelReached: 'მიღწეული დონე',
    tryAgain: 'კიდევ სცადეთ',
    level: 'დონე',
    hp: 'სიცოცხლე (HP)',
    atk: 'თავდასხმა (ATK)',
    def: 'დაცვა (DEF)',
    weapon: 'იარაღი',
    range: 'მანძილი',
    score: 'ქულა',
    goldPieces: 'ოქროს მონეტები',
    monstersKilledSidebar: 'მოკლული მონსტრები',
    restartGame: 'გადატვირთვა',
    restartGameSidebar: 'თამაშის გადატვირთვა',
    controlsHint: 'გამოიყენეთ ისრები ან WASD გადასაადგილებლად. ესროლეთ Space/F-ით. Ultimate: U/B/G/P. ნივთების შეგროვება: C.',
    moveStick: 'მართვის ჯოხი',
    fire: 'სროლა',
    shootNearest: 'უახლოესის სროლა',
    bebiaUltimate: '🇬🇪 ბებიას ძალა',
    bebiaActive: '🔥 ქართული ცეცხლი!',
    sopoUltimate: '💍 სოფოს ძალა (Proposal)',
    sopoActive: '❤️ ხელის თხოვნა...',
    irinkaUltimate: '📸 კამერის ფლეში',
    irinkaActive: '📸 განათება...',
    christineUltimate: '📖 თავების ქარიშხალი',
    christineActive: '⚡ ქარიშხალი...',
    reneUltimate: '🦊 მელიის ნახტომი',
    reneActive: '🦊 ნახტომი...',
    sandroUltimate: '🛡️ ხევსურული ფალანგა',
    sandroActive: '🛡️ დარტყმის ტალღა!',
    arcaneExpiredLog: '📖 ქრისტინეს თავების ქარიშხლის ATK გაძლიერება დასრულდა.',
    evasionExpiredLog: '🦊 რენეს მელიის აცილება და გარანტირებული კრიტები დასრულდა.',
    phalanxExpiredLog: '🛡️ სანდროს ხევსურული ფალანგის ფარი დასრულდა.',
    foxCritLog: (dmg: number) => `🦊⚡ მელიის კრიტი! ზურგიდან კრიტიკული დარტყმა ${dmg} ზიანით!`,
    foxEvadeLog: '🦊 მელიის აცილება! ოსტატურად აიცილეთ მტრის დარტყმა!',
    enemyStunnedSkipLog: '💫 მტერი დაბრმავებული/გაშეშებულია და ვერ გირტყამთ!',
    autoCollectGold: '💰 ყველაფრის შეგროვება (C)',
    autoCollecting: '🏃 ნივთების შეგროვება და გასასვლელთან მისვლა...',
    noGoldToCollect: 'შესაგროვებელი ნივთები აღარ არის და უკვე გასასვლელთან ხართ.',
    noGoldReachable: 'დარჩენილი ნივთები ან გასასვლელი მიუწვდომელია.',
    autoCollectDone: (count: number, pts: number) => count > 0 ? `✨ შეგროვდა ${count} ნივთი (+${pts} ქულა) და მიხვედით გასასვლელ კიბესთან (S)!` : '✨ მიხვედით გასასვლელ კიბესთან (S).',
    autoCollectInterrupted: '⚠️ შეგროვება შეწყდა: მტერი ახლოსაა!',
    borjomiTitle: 'ბორჯომი',
    borjomiDesc: 'ლეგენდარული ქართული მინერალური წყალი',
    borjomiStats: 'სიცოცხლის 100%-ით აღდგენა',
    borjomiExtra: 'დაადექით სიცოცხლის სრულად აღსადგენად (+15 ქულა)',
    borjomiDrankLog: (hp: number) => `🍾 გამაგრილებელი ბორჯომი! სიცოცხლე სრულად აღდგა (${hp})! (+15 ქულა)`,
    churchkhelaTitle: 'ჩურჩხელის ფარი',
    churchkhelaDesc: 'მეომრის ტკბილი ენერგია და დამცავი ფარი',
    churchkhelaStats: 'დაცვის გაძლიერება: +8 DEF (15 სვლა)',
    churchkhelaExtra: 'დაადექით დაცვისა და ჯავშნის გასაძლიერებლად (+15 ქულა)',
    churchkhelaEatenLog: (turns: number) => `🍇 ჩურჩხელის ძალა! მიიღეთ +8 DEF დამცავი ჯავშანი ${turns} სვლით! (+15 ქულა)`,
    shieldExpiredLog: '🍇 ჩურჩხელის ფარის მოქმედება დასრულდა.',
    shield: 'ფარი',
    khinkaliTitle: 'ხინკლის წვეულება',
    khinkaliDesc: 'ცხელი ქართული ძალის ხინკალი',
    khinkaliStats: '+8 ATK და ორმაგი სროლა (10 სვლა)',
    khinkaliExtra: 'დაადექით შეტევის გასაძლიერებლად და ორმაგი სროლისთვის (+15 ქულა)',
    khinkaliEatenLog: (turns: number) => `🥟 ხინკლის წვეულება! მიიღეთ +8 ATK და ორმაგი სროლა ${turns} სვლით! (+15 ქულა)`,
    khinkaliExpiredLog: '🥟 ხინკლის წვეულების ძალა დასრულდა.',
    khinkaliDoubleShotLog: (dmg: number, crit: boolean) => crit ? `🥟🍷 ორმაგი სუფრის კრიტი! მეორე დარტყმამ მიაყენა ${dmg} ზიანი!` : `🥟 ხინკლის ორმაგი სროლა! დამატებითი ${dmg} ზიანი!`,
    saperaviTitle: 'ქვევრის საფერავი',
    saperaviDesc: 'ქვევრში დაყენებული ძლიერი ღვინო',
    saperaviStats: '65% 2x კრიტი და ბონუს სვლა | -2 DEF (8 სვლა)',
    saperaviExtra: 'რისკი/ჯილდო სუფრის ძალა: უფასო სვლა და კრიტები, -2 DEF (+20 ქულა)',
    saperaviDrankLog: (turns: number) => `🍷 გაუმარჯოს! ქვევრის საფერავი: ბონუს სვლა + 65% 2x კრიტი (-2 DEF) ${turns} სვლით! (+20 ქულა)`,
    saperaviExpiredLog: '🍷 ქვევრის საფერავის სუფრის ძალა დასრულდა.',
    supraCritLog: (dmg: number) => `🍷⚡ სუფრის კრიტი! გამანადგურებელი 2x დარტყმა ${dmg} ზიანით!`,
    sopoProposesLog: "💍 სოფო მუხლზე იჩოქებს და დომინიკს ხელს სთხოვს!",
    sopoVanquishLog: "😭 სიყვარულით დაზაფრული მტრები მუხლებზე ეცემიან სასოწარკვეთილებაში, როცა სოფო მათ ამარცხებს!",
    sopoProclamation: "სოფო შეუდარებელია სილამაზესა და ბრძოლაში!",
    sopoProclamationSubtitle1: "დომინიკ, შენ ხარ ჩემი უდიდესი თავგადასავალი",
    sopoProclamationSubtitle2: "და შენთვის ხელის თხოვნა – ჩემი ყველაზე დიდებული გამარჯვება.",
    georgiaDefendedScroll: "მადლობა საქართველოს დამპყრობლებისგან დაცვისთვის.",
    replayAnthemBtn: "🎵 ჰიმნის ხელახლა ჩართვა",
    pauseAnthemBtn: "⏸️ ჰიმნის შეჩერება",
    // Logs
    welcomeLog: 'კეთილი იყოს თქვენი მობრძანება ვაულტში. ჩასასვლელად იპოვეთ კიბე (S).',
    enterLog: 'თქვენ შედიხართ ვაულტის ცივ სიღრმეებში.',
    ambushLog: (dmg: number) => `მტერმა მოულოდნელად დაგარტყათ და მოგაყენათ ${dmg} ზიანი!`,
    hitLog: (dmg: number) => `თქვენ დაარტყით მტერს ${dmg} ზიანით.`,
    enemyDefeatedLog: 'მტერი დამარცხებულია! (+20 ქულა)',
    enemyStrikeLog: (dmg: number) => `მტერმა დაგარტყათ და მოგაყენათ ${dmg} ზიანი.`,
    bossSpawnLog: "⚠️ ყურადღება: ვაულტის მბრძანებელი გამოჩნდა!",
    bossHitLog: (dmg: number) => `თქვენ დაარტყით ვაულტის მბრძანებელს ${dmg} ზიანით!`,
    bossStrikeLog: (dmg: number) => `👹 ვაულტის მბრძანებელმა დაგარტყათ გამანადგურებელი ${dmg} ზიანით!`,
    bossDefeatedLog: "🏆 ვაულტის მბრძანებელი დამარცხებულია! (+100 ქულა) გასასვლელი პორტალი გაიხსნა!",
    bossExitSealedLog: "🚪 გასასვლელი პორტალი დაბლოკილია! დაამარცხეთ ბოსი გასაქცევად!",
    goldCollectedLog: (val: number) => `თქვენ შეაგროვეთ ოქრო! (+${val} ქულა)`,
    descendLog: (lvl: number) => `ჩახვედით მე-${lvl} დონეზე. საფრთხე იზრდება.`,
    losBlockedLog: 'ხედვის არე მტერთან დაბლოკილია კედლით!',
    fireWeaponLog: (weapon: string, dmg: number) => `თქვენ ესროლეთ ${weapon} მტერს ${dmg} ზიანით.`,
    noTargetsLog: 'ხედვის არეში მტერი არ არის.',
    secretRoomDiscoveredLog: '🗝️ საიდუმლო ოთახი აღმოჩენილია! დაბზარული კედელი ჩამოიშალა და საიდუმლო საგანძური გამოჩნდა! (+50 ქულა)',
    crackedWallTitle: 'დაბზარული ქვის კედელი',
    crackedWallSubtitle: 'საიდუმლო გასასვლელი',
    crackedWallStats: 'მდგომარეობა: მყიფე და გამოფიტული',
    crackedWallExtra: 'ესროლეთ ან დაარტყით საიდუმლო ოთახის გასახსნელად!',
    // Weapons
    throwingAxe: 'სატყორცნი ცული',
    recurveBow: 'მშვილდი',
    georgianSaber: 'ქართული ხმალი',
    khevsurianSword: 'ხევსურული ფარი-ხმალი',
    khachapuri: 'ხაჭაპური',
    magicBolt: 'მაგიური ნაკადი',
    infinity: '∞',
    // High Scores & Personal Bests
    allTimeHighScore: 'ყველა დროის რეკორდი',
    personalBest: 'პირადი რეკორდი',
    deepestFloor: 'მაქსიმალური დონე',
    totalVictories: 'სულ გამარჯვებები',
    totalRuns: 'სულ თამაშები',
    newHighScoreBanner: '🎉 ახალი აბსოლუტური რეკორდი! 🎉',
    newClassRecordBanner: '⭐ ახალი კლასის რეკორდი! ⭐',
    bestLabel: 'რეკორდი',
    recentRuns: 'ბოლო თამაშები',
    viewRunHistory: '📜 თამაშების ისტორია',
    hideRunHistory: '✖ ისტორიის დახურვა',
    noRecordsYet: 'ჩანაწერები ჯერ არ არის. შეაბიჯეთ ვაულტში!',
    resetRecords: 'რეკორდების განულება',
    confirmReset: 'დარწმუნებული ხართ, რომ გსურთ ყველა რეკორდისა და ისტორიის წაშლა?',
    victoryBadge: 'გამარჯვება',
    defeatBadge: 'დამარცხება',
    floorReachedBadge: 'დონე',
    allTimeBestComparison: 'აბსოლუტური რეკორდი',
    classBestComparison: 'კლასის რეკორდი',
    // Secret Room & Bonus Vault
    secretPortalTitle: 'საიდუმლო პორტალი',
    secretPortalSubtitle: 'მისტიკური რღვევა ვაულტში',
    secretPortalStats: 'დანიშნულება: საიდუმლო საგანძურის ვაულტი',
    secretPortalExtra: 'დაადექით საიდუმლო ბონუს დონეზე გადასასვლელად!',
    secretPortalEnterLog: '🌀 ვუშ! თქვენ შეაბიჯეთ მისტიკურ პორტალში და გადახვედით საიდუმლო საგანძურის ვაულტში! (+50 ქულა)',
    secretPortalReturnLog: (lvl: number) => `🌀 თქვენ გაიარეთ დაბრუნების პორტალი და უსაფრთხოდ დაბრუნდით მე-${lvl} დონეზე!`,
    secretVaultTitle: 'საიდუმლო საგანძურის ვაულტი',
    secretVaultObjective: '🗝️ საიდუმლო საგანძური — შეაგროვეთ პრიზები და შედით დაბრუნების პორტალში!',
    secretVaultReturnPortal: 'დაბრუნების პორტალი',
    secretVaultReturnSubtitle: 'დაბრუნება წინა დონეზე'
  }
};

const getWeaponName = (charClass: CharacterClass, lang: Language) => {
  const t = TRANSLATIONS[lang];
  switch (charClass) {
    case 'Fighter': return t.throwingAxe;
    case 'Rogue': return t.recurveBow;
    case 'Rene': return t.georgianSaber;
    case 'Sandro': return t.khevsurianSword;
    case 'Bebia': return t.khachapuri;
    default: return t.magicBolt;
  }
};

const getClassName = (cls: CharacterClass, lang: Language) => {
  const t = TRANSLATIONS[lang];
  switch (cls) {
    case 'Fighter': return t.fighter;
    case 'Mage': return t.mage;
    case 'Rogue': return t.rogue;
    case 'Rene': return t.rene;
    case 'Sandro': return t.sandro;
    case 'Bebia': return t.bebia;
    default: return cls;
  }
};

const getClassEmoji = (cls: CharacterClass) => {
  switch (cls) {
    case 'Fighter': return '👑';
    case 'Mage': return '📖';
    case 'Rogue': return '📸';
    case 'Rene': return '🦊';
    case 'Sandro': return '🛡️';
    case 'Bebia': return '🇬🇪';
    default: return '';
  }
};

export interface VaultRunnerRunRecord {
  timestamp: number;
  playerClass: CharacterClass;
  score: number;
  levelReached: number;
  goldCollected: number;
  monstersKilled: number;
  outcome: 'VICTORY' | 'DEFEAT';
}

export interface VaultRunnerHighScores {
  allTimeHighScore: number;
  deepestFloor: number;
  totalVictories: number;
  totalRuns: number;
  totalGoldCollected: number;
  totalMonstersKilled: number;
  classBests: Partial<Record<CharacterClass, number>>;
  recentRuns: VaultRunnerRunRecord[];
}

export interface LastRunSummary {
  isNewAllTimeBest: boolean;
  isNewClassBest: boolean;
  previousAllTimeBest: number;
  previousClassBest: number;
  score: number;
}

const HIGH_SCORES_STORAGE_KEY = 'vault_runner_records_v1';

const DEFAULT_HIGH_SCORES: VaultRunnerHighScores = {
  allTimeHighScore: 0,
  deepestFloor: 1,
  totalVictories: 0,
  totalRuns: 0,
  totalGoldCollected: 0,
  totalMonstersKilled: 0,
  classBests: {},
  recentRuns: []
};

const loadStoredHighScores = (): VaultRunnerHighScores => {
  if (typeof window === 'undefined') return DEFAULT_HIGH_SCORES;
  try {
    const raw = localStorage.getItem(HIGH_SCORES_STORAGE_KEY);
    if (!raw) return DEFAULT_HIGH_SCORES;
    const parsed = JSON.parse(raw);
    return {
      allTimeHighScore: typeof parsed.allTimeHighScore === 'number' ? parsed.allTimeHighScore : 0,
      deepestFloor: typeof parsed.deepestFloor === 'number' ? parsed.deepestFloor : 1,
      totalVictories: typeof parsed.totalVictories === 'number' ? parsed.totalVictories : 0,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      totalGoldCollected: typeof parsed.totalGoldCollected === 'number' ? parsed.totalGoldCollected : 0,
      totalMonstersKilled: typeof parsed.totalMonstersKilled === 'number' ? parsed.totalMonstersKilled : 0,
      classBests: typeof parsed.classBests === 'object' && parsed.classBests !== null ? parsed.classBests : {},
      recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns : []
    };
  } catch (err) {
    console.warn("Failed to load Vault Runner high scores from localStorage:", err);
    return DEFAULT_HIGH_SCORES;
  }
};

const saveStoredHighScores = (scores: VaultRunnerHighScores): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(scores));
  } catch (err) {
    console.warn("Failed to save Vault Runner high scores to localStorage:", err);
  }
};

interface Position {
  x: number;
  y: number;
}

interface PlayerStats {
  class: CharacterClass;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
}

interface Enemy {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  isBoss?: boolean;
  stunTurns?: number;
}

interface SavedFloorState {
  level: number;
  grid: string[][];
  enemies: Enemy[];
  goldValues: Record<string, number>;
  portalPos: Position;
}

const getEnemyGlyph = (lvl: number, id: string, isBoss?: boolean) => {
  if (isBoss) return '👹';
  const levelIcons: Record<number, string> = {
    1: '🏛️', // Roman Column (Antiquity, Pompey's campaign in 65 BC)
    2: '🦁', // Persian Lion (Late Antiquity / Safavid Empire 3rd-18th c.)
    3: '🐴', // Horse Face (Medieval nomadic cavalry, Seljuks/Mongols 11th-13th c.)
    4: '🪆', // Nesting Doll (Modern annexation and Soviet era 19th-20th c.)
  };
  if (lvl >= 1 && lvl <= 4) {
    return levelIcons[lvl] || 'E';
  }
  const allIcons = ['🏛️', '🦁', '🐴', '🪆'];
  const parts = id.split('-');
  const idx = parts.length > 1 ? parseInt(parts[1], 10) : 0;
  const finalIndex = isNaN(idx) ? 0 : idx;
  return allIcons[finalIndex % allIcons.length];
};

const getEnemyName = (lvl: number, lang: Language, isBoss?: boolean) => {
  if (isBoss) {
    return lang === 'en' ? "Vault Warlord (BOSS)" : "ვაულტის მბრძანებელი (ბოსი)";
  }
  const names = {
    en: {
      1: "Roman Legionnaire",
      2: "Persian Immortal",
      3: "Mongol Raider",
      4: "Soviet / Russian Invader",
      5: "Elite Vault Guard"
    },
    ka: {
      1: "რომაელი ლეგიონერი",
      2: "სპარსელი მეომარი",
      3: "მონღოლი მხედარი",
      4: "რუსი დამპყრობელი",
      5: "ელიტური მცველი"
    }
  };
  return names[lang][lvl as 1|2|3|4|5] || names[lang][5];
};

const getLevelObjective = (lvl: number, lang: Language) => {
  const objectives = {
    en: {
      1: "Defend against the Roman invaders to advance.",
      2: "Defend against the Persian invaders to advance.",
      3: "Defend against the Mongolian invaders to advance.",
      4: "Defend against the Russian invaders to advance.",
      5: "Defeat the Vault Warlord to escape the dungeon!"
    },
    ka: {
      1: "გაუძელით რომაელ დამპყრობლებს წინსვლისთვის.",
      2: "გაუძელით სპარსელ დამპყრობლებს წინსვლისთვის.",
      3: "გაუძელით მონღოლ დამპყრობლებს წინსვლისთვის.",
      4: "გაუძელით რუს დამპყრობლებს წინსვლისთვის.",
      5: "დაამარცხეთ ვაულტის მბრძანებელი დუნჯიდან გასაქცევად!"
    }
  };
  return objectives[lang][lvl as 1|2|3|4|5] || objectives[lang][5];
};

// --- CLASS BALANCING ---
const CLASS_PRESETS: Record<CharacterClass, Omit<PlayerStats, 'class'>> = {
  Fighter: { hp: 120, maxHp: 120, atk: 15, def: 5 },  // High mitigation, steady damage
  Mage:    { hp: 80,  maxHp: 80,  atk: 25, def: 2 },  // Glass cannon, high offense variance
  Rogue:   { hp: 100, maxHp: 100, atk: 18, def: 3 },  // Balanced skirmisher
  Rene:    { hp: 90,  maxHp: 90,  atk: 22, def: 4 },  // Custom preset for Rene (Girl)
  Sandro:  { hp: 110, maxHp: 110, atk: 16, def: 4 },  // Custom preset for Sandro (Boy)
  Bebia:   { hp: 100, maxHp: 100, atk: 999, def: 5 }, // Turns monsters to gold in one shot!
};

// --- 8-BIT GEORGIAN ANTHEM ("TAVISUPLEBA") CHIPTUNE SYNTHESIZER ---
const NOTE_FREQS: Record<string, number> = {
  'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'Bb5': 932.33, 'B5': 987.77,
  'C6': 1046.50
};

// [leadNote, beats, harmonyNote?, bassNote?]
const ANTHEM_SCORE: [string, number, string?, string?][] = [
  // --- VERSE 1: "ჩემი ხატია სამშობლო" ---
  // Pickup: "ჩე-"
  ['F4', 0.8, 'D4', 'Bb2'],
  // "-მი ხა-ტი-ა"
  ['Bb4', 1.2, 'F4', 'Bb2'],
  ['C5', 0.6, 'G4', 'C3'],
  ['D5', 1.6, 'Bb4', 'D3'],
  // "სამ-შობ-"
  ['C5', 0.8, 'A4', 'F3'],
  ['Bb4', 0.8, 'G4', 'G2'],
  // "-ლო"
  ['A4', 1.8, 'F4', 'F2'],

  // "სახატე მთელი ქვეყანა"
  // "სა-ხა-"
  ['Bb4', 0.8, 'F4', 'Bb2'],
  ['C5', 0.8, 'G4', 'C3'],
  // "-ტე მთე-ლი"
  ['D5', 1.2, 'Bb4', 'D3'],
  ['Eb5', 0.6, 'C5', 'Eb3'],
  // "ქვე-ყა-"
  ['D5', 0.9, 'Bb4', 'Bb2'],
  ['C5', 0.9, 'A4', 'F3'],
  // "-ნა"
  ['Bb4', 2.0, 'F4', 'Bb2'],

  // --- VERSE 2: "განათებული მთა-ბარი" ---
  // "გა-ნა-თე-"
  ['F5', 1.0, 'D5', 'Bb3'],
  ['D5', 1.2, 'Bb4', 'Bb2'],
  ['Eb5', 0.6, 'C5', 'C3'],
  ['F5', 1.6, 'D5', 'D3'],
  // "-ბუ-ლი მთა-"
  ['G5', 0.8, 'Eb5', 'Eb3'],
  ['F5', 0.8, 'D5', 'Bb2'],
  // "-ბა-რი"
  ['Eb5', 1.8, 'C5', 'F3'],

  // "წილნაყარია ღმერთთანა"
  // "წილ-ნა-ყა-"
  ['F5', 0.8, 'D5', 'Bb2'],
  ['Eb5', 0.8, 'C5', 'A2'],
  ['D5', 0.8, 'Bb4', 'G2'],
  ['C5', 0.8, 'A4', 'F2'],
  // "-რი-ა ღმერთ-თა-"
  ['D5', 1.4, 'Bb4', 'Bb2'],
  ['C5', 1.2, 'A4', 'F3'],
  // "-ნა"
  ['Bb4', 2.2, 'F4', 'Bb2'],

  // --- CHORUS (CLIMAX FROM DAISI): "თავისუფლება დღეს ჩვენი" ---
  // "თა-ვი-სუფ-ლე-ბა"
  ['F5', 1.2, 'D5', 'Bb3'],
  ['D5', 0.6, 'Bb4', 'Bb2'],
  ['F5', 0.8, 'D5', 'D3'],
  ['Bb5', 1.6, 'F5', 'Bb3'],
  // "დღეს ჩვე-ნი"
  ['A5', 0.8, 'F5', 'F3'],
  ['G5', 0.8, 'Eb5', 'Eb3'],
  ['F5', 1.8, 'D5', 'Bb2'],

  // "მომავალს უმღერს დიდებას"
  // "მო-მა-ვალს"
  ['Eb5', 1.2, 'C5', 'C3'],
  ['C5', 0.6, 'A4', 'F2'],
  ['Eb5', 0.8, 'C5', 'Eb3'],
  ['G5', 1.6, 'Eb5', 'Eb3'],
  // "უმ-ღერს დი-დე-"
  ['F5', 0.8, 'D5', 'Bb2'],
  ['Eb5', 0.8, 'C5', 'F3'],
  // "-ბას"
  ['D5', 1.8, 'Bb4', 'Bb2'],

  // "ცისკრის ვარსკვლავი ამოდის"
  // "ცის-კრის ვარს-კვლა-ვი"
  ['D5', 0.8, 'Bb4', 'G2'],
  ['D5', 0.8, 'Bb4', 'F#2'],
  ['D5', 1.2, 'Bb4', 'G2'],
  ['Eb5', 0.6, 'C5', 'A2'],
  // "ა-მო-დის"
  ['F5', 1.4, 'D5', 'Bb2'],
  ['G5', 1.4, 'Eb5', 'Eb3'],

  // "ამოდის და ორ ზღვას შუა ბრწყინდება"
  // "ა-მო-დის და"
  ['F5', 0.8, 'D5', 'Bb2'],
  ['Eb5', 0.8, 'C5', 'C3'],
  ['D5', 0.8, 'Bb4', 'D3'],
  ['C5', 0.8, 'A4', 'F2'],
  // "ორ ზღვას შუ-ა ბრწყინ-დე-ბა"
  ['Bb4', 0.9, 'F4', 'G2'],
  ['C5', 0.9, 'G4', 'A2'],
  ['D5', 1.8, 'Bb4', 'Bb2'],

  // "და დიდება თავისუფლებას"
  // "და დი-დე-ბა"
  ['Eb5', 0.8, 'C5', 'Eb3'],
  ['F5', 0.8, 'D5', 'F3'],
  ['G5', 1.2, 'Eb5', 'Eb3'],
  ['F5', 0.6, 'D5', 'D3'],
  // "თა-ვი-სუფ-ლე-"
  ['Eb5', 1.2, 'C5', 'C3'],
  ['D5', 1.2, 'Bb4', 'Bb2'],

  // --- FINAL TRIUMPH: "თავისუფლებას დიდება!" ---
  // "თა-ვი-სუფ-ლე-ბას"
  ['C5', 1.2, 'A4', 'F2'],
  ['D5', 0.6, 'Bb4', 'G2'],
  ['Eb5', 0.9, 'C5', 'A2'],
  ['C5', 0.9, 'A4', 'F3'],
  // "დი-დე-ბა!"
  ['Bb4', 3.2, 'F4', 'Bb2'],

  // Grand Orchestral Resolution Flourish
  ['F5', 0.8, 'D5', 'Bb3'],
  ['G5', 0.6, 'Eb5', 'Eb3'],
  ['F5', 0.8, 'D5', 'F3'],
  ['D5', 0.8, 'Bb4', 'D3'],
  ['Bb4', 3.6, 'F4', 'Bb2']
];

function play8BitGeorgianAnthem(): () => void {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return () => {};
    const ctx = new AudioContext();
    const now = ctx.currentTime + 0.06;
    const tempo = 0.46; // Solemn & majestic anthem pace

    let noteTime = now;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.24, ctx.currentTime);
    masterGain.connect(ctx.destination);

    ANTHEM_SCORE.forEach(([leadNote, beats, harmonyNote, bassNote]) => {
      const dur = beats * tempo;
      const leadFreq = NOTE_FREQS[leadNote];

      // 1. Lead Melody (NES Square Pulse 1)
      if (leadFreq) {
        const leadOsc = ctx.createOscillator();
        const leadGain = ctx.createGain();
        leadOsc.type = 'square';
        leadOsc.frequency.setValueAtTime(leadFreq, noteTime);

        // Expressive retro envelope with slight vibrato on long notes
        if (beats >= 1.5) {
          leadOsc.frequency.setValueAtTime(leadFreq, noteTime);
          leadOsc.frequency.setValueAtTime(leadFreq, noteTime + dur * 0.35);
          // subtle vibrato
          leadOsc.frequency.linearRampToValueAtTime(leadFreq * 1.008, noteTime + dur * 0.55);
          leadOsc.frequency.linearRampToValueAtTime(leadFreq * 0.993, noteTime + dur * 0.75);
          leadOsc.frequency.linearRampToValueAtTime(leadFreq, noteTime + dur * 0.95);
        }

        leadGain.gain.setValueAtTime(0.001, noteTime);
        leadGain.gain.linearRampToValueAtTime(0.22, noteTime + 0.02);
        leadGain.gain.exponentialRampToValueAtTime(0.15, noteTime + dur * 0.75);
        leadGain.gain.linearRampToValueAtTime(0.001, noteTime + dur * 0.96);

        leadOsc.connect(leadGain);
        leadGain.connect(masterGain);

        leadOsc.start(noteTime);
        leadOsc.stop(noteTime + dur * 0.97);
      }

      // 2. Choral Harmony (NES Square Pulse 2)
      if (harmonyNote) {
        const harmFreq = NOTE_FREQS[harmonyNote];
        if (harmFreq) {
          const harmOsc = ctx.createOscillator();
          const harmGain = ctx.createGain();
          harmOsc.type = 'square';
          harmOsc.frequency.setValueAtTime(harmFreq, noteTime);

          harmGain.gain.setValueAtTime(0.001, noteTime);
          harmGain.gain.linearRampToValueAtTime(0.12, noteTime + 0.02);
          harmGain.gain.exponentialRampToValueAtTime(0.08, noteTime + dur * 0.75);
          harmGain.gain.linearRampToValueAtTime(0.001, noteTime + dur * 0.96);

          harmOsc.connect(harmGain);
          harmGain.connect(masterGain);

          harmOsc.start(noteTime);
          harmOsc.stop(noteTime + dur * 0.97);
        }
      }

      // 3. Bass Counterpoint (NES Triangle Bass)
      if (bassNote) {
        const bassFreq = NOTE_FREQS[bassNote];
        if (bassFreq) {
          const bassOsc = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(bassFreq, noteTime);

          bassGain.gain.setValueAtTime(0.001, noteTime);
          bassGain.gain.linearRampToValueAtTime(0.28, noteTime + 0.03);
          bassGain.gain.exponentialRampToValueAtTime(0.16, noteTime + dur * 0.85);
          bassGain.gain.linearRampToValueAtTime(0.001, noteTime + dur * 0.98);

          bassOsc.connect(bassGain);
          bassGain.connect(masterGain);

          bassOsc.start(noteTime);
          bassOsc.stop(noteTime + dur * 0.99);
        }
      }

      noteTime += dur;
    });

    return () => {
      try {
        ctx.close();
      } catch (e) {
        // already closed
      }
    };
  } catch (err) {
    console.warn("Could not initialize 8-bit audio anthem:", err);
    return () => {};
  }
}

interface GeorgianHillVictorySceneProps {
  charClass: CharacterClass;
  lang: Language;
}

const GeorgianHillVictoryScene: React.FC<GeorgianHillVictorySceneProps> = ({ charClass, lang }) => {
  const [isPlayingAnthem, setIsPlayingAnthem] = useState<boolean>(true);
  const stopAnthemRef = useRef<(() => void) | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const stopFn = play8BitGeorgianAnthem();
    stopAnthemRef.current = stopFn;
    setIsPlayingAnthem(true);

    return () => {
      if (stopAnthemRef.current) {
        stopAnthemRef.current();
        stopAnthemRef.current = null;
      }
    };
  }, []);

  const handleToggleAnthem = () => {
    if (isPlayingAnthem) {
      if (stopAnthemRef.current) {
        stopAnthemRef.current();
        stopAnthemRef.current = null;
      }
      setIsPlayingAnthem(false);
    } else {
      if (stopAnthemRef.current) {
        stopAnthemRef.current();
      }
      stopAnthemRef.current = play8BitGeorgianAnthem();
      setIsPlayingAnthem(true);
    }
  };

  return (
    <div className="georgian-victory-wrapper" style={{ width: '100%', maxWidth: '520px', margin: '0 auto 24px auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pixel-twinkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes hero-climb {
          0% { transform: translate(20px, 160px); }
          25% { transform: translate(110px, 125px); }
          50% { transform: translate(190px, 95px); }
          75% { transform: translate(270px, 65px); }
          100% { transform: translate(320px, 45px); }
        }
        @keyframes hero-bob {
          0%, 100% { margin-top: 0px; }
          50% { margin-top: -3px; }
        }
        @keyframes flag-raise {
          0%, 75% { transform: scale(0); opacity: 0; }
          85% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes flag-wave-8bit {
          0% { transform: skewY(0deg) scaleX(1); }
          25% { transform: skewY(2deg) scaleX(0.97); }
          50% { transform: skewY(0deg) scaleX(1.02); }
          75% { transform: skewY(-2deg) scaleX(0.97); }
          100% { transform: skewY(0deg) scaleX(1); }
        }
        @keyframes scroll-unfurl {
          0% { opacity: 0; transform: translateY(-15px) scaleY(0.6); }
          100% { opacity: 1; transform: translateY(0) scaleY(1); }
        }
        @keyframes spark-float {
          0% { transform: translateY(0px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(-20px) rotate(90deg); opacity: 0; }
        }
      `}} />

      {/* Decorative 8-bit Scroll Banner */}
      <div
        className="scroll-proclamation"
        style={{
          animation: 'scroll-unfurl 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
          background: 'linear-gradient(to right, #f4e2bb, #fffdf2, #f4e2bb)',
          color: '#3e2723',
          border: '3px solid #8d6e63',
          borderRadius: '4px',
          padding: '10px 18px',
          marginBottom: '14px',
          boxShadow: '0 6px 20px rgba(0,0,0,0.8), inset 0 0 10px rgba(141,110,99,0.35)',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '13px',
          letterSpacing: '0.5px',
          fontFamily: GEORGIAN_MONO_FONT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          width: '100%',
          boxSizing: 'border-box',
          borderLeftWidth: '12px',
          borderRightWidth: '12px',
          lineHeight: '1.4'
        }}
      >
        <span style={{ fontSize: '18px' }}>📜</span>
        <span>{t.georgiaDefendedScroll}</span>
        <span style={{ fontSize: '18px' }}>📜</span>
      </div>

      {/* 8-Bit Pixel Art Scene Frame */}
      <div
        style={{
          width: '100%',
          height: '240px',
          backgroundColor: '#0a1128',
          border: '4px solid #333',
          borderRadius: '8px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 30px rgba(0,0,0,0.9), 0 0 15px rgba(0,229,255,0.2)'
        }}
      >
        <svg
          viewBox="0 0 460 240"
          style={{ width: '100%', height: '100%', display: 'block', shapeRendering: 'crispEdges' }}
        >
          <defs>
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#050a18" />
              <stop offset="60%" stopColor="#1c2541" />
              <stop offset="100%" stopColor="#3a506b" />
            </linearGradient>
            <filter id="pixelGlow">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#ffd700" floodOpacity="0.8" />
            </filter>
          </defs>
          <rect width="460" height="240" fill="url(#skyGrad)" />

          {/* Twinkling Pixel Stars */}
          <rect x="30" y="20" width="3" height="3" fill="#ffffff" style={{ animation: 'pixel-twinkle 2s infinite ease-in-out' }} />
          <rect x="80" y="45" width="2" height="2" fill="#ffe066" style={{ animation: 'pixel-twinkle 2.5s infinite ease-in-out 0.5s' }} />
          <rect x="140" y="15" width="3" height="3" fill="#ffffff" style={{ animation: 'pixel-twinkle 1.8s infinite ease-in-out 0.2s' }} />
          <rect x="200" y="35" width="2" height="2" fill="#ffe066" style={{ animation: 'pixel-twinkle 2.2s infinite ease-in-out 0.8s' }} />
          <rect x="260" y="22" width="3" height="3" fill="#ffffff" style={{ animation: 'pixel-twinkle 3s infinite ease-in-out 1.2s' }} />
          <rect x="330" y="40" width="2" height="2" fill="#ffe066" style={{ animation: 'pixel-twinkle 2.1s infinite ease-in-out 0.3s' }} />
          <rect x="410" y="18" width="3" height="3" fill="#ffffff" style={{ animation: 'pixel-twinkle 1.9s infinite ease-in-out 0.7s' }} />
          <rect x="390" y="55" width="2" height="2" fill="#ffffff" style={{ animation: 'pixel-twinkle 2.4s infinite ease-in-out 1.5s' }} />

          {/* Distant Caucasus Mountain Peaks */}
          <polygon points="40,180 110,90 180,180" fill="#202c39" />
          <polygon points="100,105 110,90 120,105" fill="#e0e1dd" />

          <polygon points="140,180 230,70 320,180" fill="#1b263b" />
          <polygon points="215,92 230,70 245,92" fill="#ffffff" />

          <polygon points="280,180 370,85 460,180" fill="#202c39" />
          <polygon points="355,102 370,85 385,102" fill="#e0e1dd" />

          {/* Stepped 8-Bit Rolling Green Hill */}
          <path
            d="
              M 0 240 
              L 0 195 
              L 40 195 L 40 180 
              L 80 180 L 80 165 
              L 125 165 L 125 150 
              L 170 150 L 170 135 
              L 215 135 L 215 120 
              L 260 120 L 260 105 
              L 305 105 L 305 95 
              L 360 95 L 360 110 
              L 405 110 L 405 130 
              L 460 130 L 460 240 Z
            "
            fill="#2d6a4f"
          />
          <path
            d="
              M 0 195 L 40 195 
              M 40 180 L 80 180 
              M 80 165 L 125 165 
              M 125 150 L 170 150 
              M 170 135 L 215 135 
              M 215 120 L 260 120 
              M 260 105 L 305 105 
              M 305 95 L 360 95 
              M 360 110 L 405 110 
              M 405 130 L 460 130
            "
            stroke="#52b788"
            strokeWidth="4"
          />
          <rect x="0" y="210" width="460" height="30" fill="#1b4332" />

          {/* Flagpole on Summit */}
          <g style={{ animation: 'flag-raise 4.2s ease-out forwards', transformOrigin: '355px 95px' }}>
            <rect x="355" y="32" width="4" height="65" fill="#ffd700" />
            <circle cx="357" cy="32" r="4" fill="#ffeb3b" filter="url(#pixelGlow)" />

            {/* Georgian 5-Cross Flag */}
            <g style={{ animation: 'flag-wave-8bit 2.4s infinite ease-in-out', transformOrigin: '359px 34px' }}>
              <rect x="359" y="34" width="54" height="36" fill="#ffffff" rx="1" stroke="#ccc" strokeWidth="0.5" />
              <rect x="359" y="49" width="54" height="6" fill="#ff0000" />
              <rect x="382" y="34" width="8" height="36" fill="#ff0000" />
              
              <rect x="367" y="39" width="6" height="2" fill="#ff0000" />
              <rect x="369" y="37" width="2" height="6" fill="#ff0000" />
              <rect x="397" y="39" width="6" height="2" fill="#ff0000" />
              <rect x="399" y="37" width="2" height="6" fill="#ff0000" />
              <rect x="367" y="61" width="6" height="2" fill="#ff0000" />
              <rect x="369" y="59" width="2" height="6" fill="#ff0000" />
              <rect x="397" y="61" width="6" height="2" fill="#ff0000" />
              <rect x="399" y="59" width="2" height="6" fill="#ff0000" />
            </g>

            {/* Sparkles / Confetti */}
            <rect x="345" y="24" width="4" height="4" fill="#ffd700" style={{ animation: 'spark-float 1.8s infinite linear 0.1s' }} />
            <rect x="385" y="18" width="3" height="3" fill="#ffffff" style={{ animation: 'spark-float 2.1s infinite linear 0.4s' }} />
            <rect x="420" y="28" width="4" height="4" fill="#ff1744" style={{ animation: 'spark-float 1.6s infinite linear 0.8s' }} />
            <rect x="330" y="40" width="3" height="3" fill="#ffd700" style={{ animation: 'spark-float 2.3s infinite linear 1.2s' }} />
          </g>

          {/* 8-Bit Climbing Character Sprite */}
          <g style={{ animation: 'hero-climb 3.8s ease-in-out forwards' }}>
            <g style={{ animation: 'hero-bob 0.28s infinite ease-in-out' }}>
              {/* Sandro */}
              {charClass === 'Sandro' && (
                <g>
                  <rect x="0" y="0" width="16" height="12" fill="#cfd8dc" />
                  <rect x="3" y="4" width="10" height="3" fill="#263238" />
                  <rect x="6" y="-3" width="4" height="4" fill="#ff1744" />
                  <rect x="2" y="12" width="12" height="14" fill="#1976d2" />
                  <rect x="5" y="14" width="6" height="6" fill="#ffd700" />
                  <circle cx="18" cy="18" r="8" fill="#78909c" stroke="#cfd8dc" strokeWidth="2" />
                  <rect x="16" y="13" width="4" height="10" fill="#d32f2f" />
                  <rect x="13" y="16" width="10" height="4" fill="#d32f2f" />
                  <rect x="3" y="26" width="4" height="8" fill="#37474f" />
                  <rect x="9" y="26" width="4" height="8" fill="#37474f" />
                </g>
              )}

              {/* Rene */}
              {charClass === 'Rene' && (
                <g>
                  <rect x="2" y="0" width="14" height="12" fill="#e65100" />
                  <polygon points="2,0 5,-4 7,0" fill="#e65100" />
                  <polygon points="11,0 13,-4 16,0" fill="#e65100" />
                  <rect x="5" y="4" width="8" height="4" fill="#212121" />
                  <rect x="6" y="5" width="2" height="2" fill="#00e5ff" />
                  <rect x="2" y="12" width="12" height="14" fill="#2e7d32" />
                  <rect x="16" y="8" width="3" height="18" fill="#eceff1" />
                  <rect x="14" y="22" width="7" height="3" fill="#ffd700" />
                  <rect x="3" y="26" width="4" height="8" fill="#b71c1c" />
                  <rect x="9" y="26" width="4" height="8" fill="#b71c1c" />
                </g>
              )}

              {/* Bebia */}
              {charClass === 'Bebia' && (
                <g>
                  <rect x="1" y="-2" width="16" height="14" fill="#f5f5f5" rx="2" />
                  <rect x="4" y="3" width="10" height="8" fill="#ffcc80" />
                  <rect x="5" y="5" width="2" height="2" fill="#212121" />
                  <rect x="11" y="5" width="2" height="2" fill="#212121" />
                  <rect x="7" y="8" width="4" height="2" fill="#e57373" />
                  <rect x="2" y="12" width="14" height="16" fill="#880e4f" />
                  <rect x="5" y="14" width="8" height="14" fill="#ffffff" />
                  <ellipse cx="18" cy="18" rx="7" ry="4" fill="#ffd54f" stroke="#ff9800" strokeWidth="1" />
                  <ellipse cx="18" cy="18" rx="3" ry="2" fill="#fff9c4" />
                  <circle cx="18" cy="18" r="1.5" fill="#ff6f00" />
                  <rect x="4" y="28" width="4" height="6" fill="#424242" />
                  <rect x="10" y="28" width="4" height="6" fill="#424242" />
                </g>
              )}

              {/* Fighter / Sopo */}
              {charClass === 'Fighter' && (
                <g>
                  <polygon points="2,0 4,-5 6,0 9,-6 12,0 14,-5 16,0" fill="#ffd700" />
                  <circle cx="9" cy="-3" r="1.5" fill="#ff1744" />
                  <rect x="2" y="0" width="14" height="12" fill="#3e2723" />
                  <rect x="4" y="2" width="10" height="9" fill="#ffcc80" />
                  <rect x="5" y="4" width="2" height="2" fill="#ff4081" />
                  <rect x="11" y="4" width="2" height="2" fill="#ff4081" />
                  <rect x="7" y="8" width="4" height="1" fill="#e91e63" />
                  <rect x="2" y="12" width="14" height="16" fill="#e91e63" />
                  <polygon points="0,28 18,28 14,14 4,14" fill="#ad1457" />
                  <rect x="5" y="14" width="8" height="3" fill="#ffd700" />
                  <polygon points="19,10 23,10 25,14 21,18 17,14" fill="#00e5ff" filter="url(#pixelGlow)" />
                  <circle cx="21" cy="13" r="2" fill="#ffffff" />
                  <rect x="4" y="28" width="4" height="6" fill="#880e4f" />
                  <rect x="10" y="28" width="4" height="6" fill="#880e4f" />
                </g>
              )}

              {/* Mage */}
              {charClass === 'Mage' && (
                <g>
                  <polygon points="0,2 9,-8 18,2" fill="#4a148c" />
                  <rect x="0" y="0" width="18" height="3" fill="#7b1fa2" />
                  <rect x="7" y="0" width="4" height="3" fill="#ffd700" />
                  <rect x="4" y="3" width="10" height="8" fill="#ffcc80" />
                  <rect x="6" y="5" width="2" height="2" fill="#00e5ff" />
                  <rect x="10" y="5" width="2" height="2" fill="#00e5ff" />
                  <polygon points="4,9 9,16 14,9" fill="#e0e0e0" />
                  <rect x="2" y="12" width="14" height="16" fill="#311b92" />
                  <rect x="6" y="15" width="6" height="13" fill="#512da8" />
                  <rect x="17" y="6" width="3" height="22" fill="#795548" />
                  <circle cx="18.5" cy="5" r="4" fill="#00e5ff" filter="url(#pixelGlow)" />
                  <rect x="17" y="14" width="6" height="8" fill="#ffd700" />
                  <rect x="18" y="15" width="4" height="6" fill="#1a237e" />
                  <rect x="3" y="28" width="4" height="6" fill="#1a237e" />
                  <rect x="11" y="28" width="4" height="6" fill="#1a237e" />
                </g>
              )}

              {/* Rogue */}
              {charClass === 'Rogue' && (
                <g>
                  <rect x="1" y="-1" width="16" height="13" fill="#263238" rx="2" />
                  <rect x="4" y="4" width="10" height="4" fill="#ffcc80" />
                  <rect x="5" y="4" width="3" height="2" fill="#00e5ff" />
                  <rect x="10" y="4" width="3" height="2" fill="#00e5ff" />
                  <rect x="4" y="7" width="10" height="4" fill="#37474f" />
                  <rect x="2" y="12" width="14" height="14" fill="#37474f" />
                  <rect x="3" y="15" width="12" height="3" fill="#8d6e63" />
                  <rect x="7" y="15" width="4" height="3" fill="#ffd700" />
                  <rect x="15" y="14" width="8" height="6" fill="#424242" stroke="#212121" strokeWidth="0.5" />
                  <circle cx="19" cy="17" r="2" fill="#ffd700" />
                  <circle cx="19" cy="17" r="1" fill="#00e5ff" />
                  <rect x="16" y="12" width="3" height="2" fill="#9e9e9e" />
                  <rect x="3" y="26" width="4" height="8" fill="#212121" />
                  <rect x="9" y="26" width="4" height="8" fill="#212121" />
                </g>
              )}
            </g>
          </g>
        </svg>
      </div>

      {/* 8-Bit Anthem Control Button */}
      <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
        <button
          onClick={handleToggleAnthem}
          style={{
            padding: '8px 16px',
            fontSize: '13px',
            backgroundColor: isPlayingAnthem ? '#1b4332' : '#222',
            border: '1px solid #52b788',
            color: '#fff',
            borderRadius: '6px',
            cursor: 'pointer',
            fontFamily: GEORGIAN_MONO_FONT,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#52b788'; e.currentTarget.style.color = '#000'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = isPlayingAnthem ? '#1b4332' : '#222'; e.currentTarget.style.color = '#fff'; }}
        >
          {isPlayingAnthem ? t.pauseAnthemBtn : t.replayAnthemBtn}
        </button>
      </div>
    </div>
  );
};

export default function VaultRunner() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [playerClass, setPlayerClass] = useState<CharacterClass>('Fighter');
  const [playerStats, setPlayerStats] = useState<PlayerStats>({ class: 'Fighter', ...CLASS_PRESETS.Fighter });
  const [playerPosition, setPlayerPosition] = useState<Position>({ x: 1, y: 1 });
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [grid, setGrid] = useState<string[][]>([]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const enemiesRef = React.useRef<Enemy[]>(enemies);
  useEffect(() => {
    enemiesRef.current = enemies;
  }, [enemies]);
  const [lang, setLang] = useState<Language>('en');
  const [log, setLog] = useState<string[]>([]);
  const [goldCollected, setGoldCollected] = useState<number>(0);
  const [monstersKilled, setMonstersKilled] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [goldValues, setGoldValues] = useState<Record<string, number>>({});
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [shieldTurns, setShieldTurns] = useState<number>(0);
  const [khinkaliTurns, setKhinkaliTurns] = useState<number>(0);
  const [saperaviTurns, setSaperaviTurns] = useState<number>(0);
  const [arcaneTurns, setArcaneTurns] = useState<number>(0);
  const [evasionTurns, setEvasionTurns] = useState<number>(0);
  const [phalanxTurns, setPhalanxTurns] = useState<number>(0);
  const [secretsRevealed, setSecretsRevealed] = useState<boolean>(false);
  const [activeClassOverlay, setActiveClassOverlay] = useState<'NONE' | 'CAMERA_FLASH' | 'CHAPTER_STORM' | 'FOX_DASH' | 'PHALANX'>('NONE');
  const [isSecretRoom, setIsSecretRoom] = useState<boolean>(false);
  const savedFloorStateRef = React.useRef<SavedFloorState | null>(null);

  // Persistent High Scores & Personal Bests State
  const [highScores, setHighScores] = useState<VaultRunnerHighScores>(DEFAULT_HIGH_SCORES);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [lastRunSummary, setLastRunSummary] = useState<LastRunSummary | null>(null);
  const hasRecordedRunRef = useRef<boolean>(false);

  // Load high scores on client mount
  useEffect(() => {
    setHighScores(loadStoredHighScores());
  }, []);

  const t = TRANSLATIONS[lang];

  // Record completed run exactly once upon VICTORY or DEFEAT
  useEffect(() => {
    if ((gameState === 'VICTORY' || gameState === 'DEFEAT') && !hasRecordedRunRef.current) {
      hasRecordedRunRef.current = true;

      const prevScores = loadStoredHighScores();
      const prevAllTime = prevScores.allTimeHighScore;
      const prevClassBest = prevScores.classBests[playerClass] ?? 0;

      const isNewAllTime = score > prevAllTime;
      const isNewClass = score > prevClassBest;

      setLastRunSummary({
        isNewAllTimeBest: isNewAllTime,
        isNewClassBest: isNewClass,
        previousAllTimeBest: prevAllTime,
        previousClassBest: prevClassBest,
        score
      });

      const newRunRecord: VaultRunnerRunRecord = {
        timestamp: Date.now(),
        playerClass,
        score,
        levelReached: currentLevel,
        goldCollected,
        monstersKilled,
        outcome: gameState
      };

      const updatedScores: VaultRunnerHighScores = {
        allTimeHighScore: Math.max(prevAllTime, score),
        deepestFloor: Math.max(prevScores.deepestFloor, currentLevel),
        totalVictories: prevScores.totalVictories + (gameState === 'VICTORY' ? 1 : 0),
        totalRuns: prevScores.totalRuns + 1,
        totalGoldCollected: prevScores.totalGoldCollected + goldCollected,
        totalMonstersKilled: prevScores.totalMonstersKilled + monstersKilled,
        classBests: {
          ...prevScores.classBests,
          [playerClass]: Math.max(prevClassBest, score)
        },
        recentRuns: [newRunRecord, ...prevScores.recentRuns].slice(0, 5)
      };

      setHighScores(updatedScores);
      saveStoredHighScores(updatedScores);
    }
  }, [gameState, score, currentLevel, goldCollected, monstersKilled, playerClass]);

  const handleResetRecords = () => {
    if (typeof window !== 'undefined') {
      if (window.confirm(t.confirmReset)) {
        saveStoredHighScores(DEFAULT_HIGH_SCORES);
        setHighScores(DEFAULT_HIGH_SCORES);
        setLastRunSummary(null);
      }
    }
  };

  useEffect(() => {
    if (gameState === 'START' || gameState === 'SELECT_CHARACTER') {
      setLog([TRANSLATIONS[lang].welcomeLog]);
    }
  }, [lang, gameState]);
  
  // --- PROJECTILE VISUALS STATE ---
  const [projectilePath, setProjectilePath] = useState<Position[]>([]);
  const [projectileColor, setProjectileColor] = useState<string>('');
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [explosionPositions, setExplosionPositions] = useState<Position[]>([]);

  const [isBebiaActive, setIsBebiaActive] = useState<boolean>(false);
  const [isSopoActive, setIsSopoActive] = useState<boolean>(false);
  const [isAutoCollecting, setIsAutoCollecting] = useState<boolean>(false);
  const autoCollectIntervalRef = React.useRef<any>(null);
  const [ultimatePhase, setUltimatePhase] = useState<'NONE' | 'FRIGHTENED' | 'PROPOSING' | 'VANQUISHING' | 'CHASING' | 'FLAG'>('NONE');
  const [bebiaRunnerPos, setBebiaRunnerPos] = useState<Position | null>(null);
  const [sopoRunnerPos, setSopoRunnerPos] = useState<Position | null>(null);
  const [dominickPosition, setDominickPosition] = useState<Position | null>(null);
  const audioBebiaUltimateRef = React.useRef<HTMLAudioElement | null>(null);
  const audioSopoWinsRef = React.useRef<HTMLAudioElement | null>(null);
  const proposalVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const sopoProposalDismissRef = React.useRef<(() => void) | null>(null);
  const [isSopoAudioPlaying, setIsSopoAudioPlaying] = useState<boolean>(false);
  const [ultimateCharges, setUltimateCharges] = useState<number>(1);

  const dismissSopoProposal = useCallback(() => {
    if (sopoProposalDismissRef.current) {
      sopoProposalDismissRef.current();
      sopoProposalDismissRef.current = null;
    }
  }, []);

  const [isBossIntro, setIsBossIntro] = useState<boolean>(false);
  const [bossEntrancePhase, setBossEntrancePhase] = useState<'NONE' | 'SUMMONING' | 'METEOR_SLAM' | 'ROAR'>('NONE');
  const [startingMode, setStartingMode] = useState<'CAMPAIGN' | 'BOSS'>('CAMPAIGN');
  const secretRoomFloorRef = React.useRef<number>(3);
  const bossIntroTimerRef = React.useRef<any>(null);
  const bossPhaseTimersRef = React.useRef<any[]>([]);

  const voiceToggleRef = React.useRef<boolean>(false);
  const audioGeorgiaRef = React.useRef<HTMLAudioElement | null>(null);
  const audioKhachapuriRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioGeorgiaRef.current = new Audio('/audio/bebia_georgia.mp3');
      audioGeorgiaRef.current.load();
      audioKhachapuriRef.current = new Audio('/audio/bebia_khachapuri.mp3');
      audioKhachapuriRef.current.load();
      audioBebiaUltimateRef.current = new Audio('/audio/khachapuri_fire.mp3');
      audioBebiaUltimateRef.current.load();
      audioSopoWinsRef.current = new Audio('/audio/Sopo_Wins.mp3');
      audioSopoWinsRef.current.load();
    }

    return () => {
      if (autoCollectIntervalRef.current) {
        clearInterval(autoCollectIntervalRef.current);
        autoCollectIntervalRef.current = null;
      }
      if (bossIntroTimerRef.current) {
        clearTimeout(bossIntroTimerRef.current);
        bossIntroTimerRef.current = null;
      }
      bossPhaseTimersRef.current.forEach(t => clearTimeout(t));
      bossPhaseTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (audioSopoWinsRef.current) {
        audioSopoWinsRef.current.pause();
        audioSopoWinsRef.current.currentTime = 0;
        setIsSopoAudioPlaying(false);
      }
      if (proposalVideoRef.current) {
        proposalVideoRef.current.pause();
      }
      if (sopoProposalDismissRef.current) {
        sopoProposalDismissRef.current();
        sopoProposalDismissRef.current = null;
      }
    }
  }, [gameState]);

  useEffect(() => {
    if (ultimatePhase === 'FLAG' && isSopoActive && proposalVideoRef.current) {
      const video = proposalVideoRef.current;
      video.currentTime = 0;
      video.muted = false;
      video.volume = 1.0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.warn('Unmuted proposal video autoplay blocked by browser policy, trying muted:', err);
          video.muted = true;
          video.play().catch(e => console.error('Muted proposal video autoplay failed:', e));
        });
      }
    }
  }, [ultimatePhase, isSopoActive]);

  const toggleSopoWinsAudio = () => {
    if (audioSopoWinsRef.current) {
      if (isSopoAudioPlaying) {
        audioSopoWinsRef.current.pause();
        setIsSopoAudioPlaying(false);
      } else {
        audioSopoWinsRef.current.currentTime = 0;
        audioSopoWinsRef.current.play()
          .then(() => setIsSopoAudioPlaying(true))
          .catch(err => console.error('Failed to play victory audio:', err));
        
        audioSopoWinsRef.current.onended = () => {
          setIsSopoAudioPlaying(false);
        };
      }
    }
  };

  const playLaserSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.warn("Web Audio failed", e);
    }
  }, []);

  const playBebiaVoice = useCallback(() => {
    const isGeorgia = voiceToggleRef.current;
    voiceToggleRef.current = !voiceToggleRef.current;
    
    // Add to game log so it is visual
    const displayPhrase = isGeorgia ? 'საქართველოსთვის!' : 'ხაჭაპური, ცეცხლი!';
    setLog(prev => [`Bebia: "${displayPhrase}"`, ...prev]);

    try {
      const audio = isGeorgia ? audioGeorgiaRef.current : audioKhachapuriRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(e => console.warn("Failed to play audio file:", e));
      }
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }, []);

  // --- LINE OF SIGHT CHECK (Bresenham's Line Algorithm) ---
  const hasLineOfSight = useCallback((x1: number, y1: number, x2: number, y2: number, currentGrid: string[][]) => {
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;

    let curX = x1;
    let curY = y1;

    while (true) {
      if (curX === x2 && curY === y2) return true;
      if ((curX !== x1 || curY !== y1) && (curX !== x2 || curY !== y2)) {
        if (currentGrid[curY] && (currentGrid[curY][curX] === '#' || currentGrid[curY][curX] === 'W')) {
          return false;
        }
      }

      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        curX += sx;
      }
      if (e2 < dx) {
        err += dx;
        curY += sy;
      }
    }
  }, []);

  // --- GET BRESENHAM LINE PATH ---
  const getBresenhamPath = useCallback((x1: number, y1: number, x2: number, y2: number) => {
    const path: Position[] = [];
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;

    let curX = x1;
    let curY = y1;

    while (true) {
      if (curX === x2 && curY === y2) break;
      if (curX !== x1 || curY !== y1) {
        path.push({ x: curX, y: curY });
      }

      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        curX += sx;
      }
      if (e2 < dx) {
        err += dx;
        curY += sy;
      }
    }
    return path;
  }, []);

  const triggerBebiaUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en' 
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor." 
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.", 
        ...prev
      ]);
      return;
    }
    if (enemies.length === 0) {
      setLog(prev => [lang === 'en' ? "No enemies to destroy!" : "დასამარცხებელი მტერი არ არის!", ...prev]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsBebiaActive(true);
    setUltimatePhase('FRIGHTENED');
    setLog(prev => [lang === 'en' ? "🔥 Bebia Ultimate Activated! 🇬🇪" : "🔥 ბებიას ძალა გააქტიურებულია! 🇬🇪", ...prev]);
    setLog(prev => [lang === 'en' ? "😱 Monsters are terrified! They run frantically!" : "😱 მონსტრები შეშინდნენ! ისინი გიჟივით დარბიან!", ...prev]);

    try {
      if (audioBebiaUltimateRef.current) {
        audioBebiaUltimateRef.current.currentTime = 0;
        audioBebiaUltimateRef.current.play().catch(e => console.warn("Failed to play Bebia ultimate sound:", e));
      }
    } catch (e) {
      console.warn("Audio playback failed", e);
    }

    // Start frantic random movement interval
    const intervalId = setInterval(() => {
      setEnemies(prevEnemies => {
        const next = prevEnemies.map(e => {
          const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
          ];
          const shuffled = dirs.sort(() => Math.random() - 0.5);
          for (const d of shuffled) {
            const nx = e.x + d.dx;
            const ny = e.y + d.dy;
            if (grid[ny] && grid[ny][nx] !== '#' && !(nx === playerPosition.x && ny === playerPosition.y)) {
              return { ...e, x: nx, y: ny };
            }
          }
          return e;
        });
        enemiesRef.current = next;
        return next;
      });
    }, 150);

    // After 2.0 seconds of frantic running, proceed to the Georgian flag chasing/explosion phase
    setTimeout(() => {
      clearInterval(intervalId);
      setUltimatePhase('CHASING');
      setLog(prev => [lang === 'en' ? "🇬🇪 Bebia charges across the Vault in the name of Georgia!" : "🇬🇪 ბებია გარბის საქართველოს სახელით!", ...prev]);

      // Snapshot latest enemies from ref to avoid stale closure
      const currentEnemies = [...enemiesRef.current];
      if (currentEnemies.length === 0) {
        setBebiaRunnerPos(null);
        setIsBebiaActive(false);
        setUltimatePhase('NONE');
        return;
      }

      // Calculate path hitting all monsters sequentially using nearest neighbor
      let currentLoc = { ...playerPosition };
      const orderedTargets: Enemy[] = [];
      const remainingTargets = [...currentEnemies];

      while (remainingTargets.length > 0) {
        let closestIdx = 0;
        let minDistance = Infinity;
        for (let i = 0; i < remainingTargets.length; i++) {
          const t = remainingTargets[i];
          const dist = Math.abs(t.x - currentLoc.x) + Math.abs(t.y - currentLoc.y);
          if (dist < minDistance) {
            minDistance = dist;
            closestIdx = i;
          }
        }
        const closest = remainingTargets.splice(closestIdx, 1)[0];
        orderedTargets.push(closest);
        currentLoc = { x: closest.x, y: closest.y };
      }

      // Build fullPath including the destination tile of each segment!
      let pathSteps: Position[] = [];
      let lastPos = { ...playerPosition };
      orderedTargets.forEach(target => {
        const seg = getBresenhamPath(lastPos.x, lastPos.y, target.x, target.y);
        pathSteps = [...pathSteps, ...seg, { x: target.x, y: target.y }];
        lastPos = { x: target.x, y: target.y };
      });

      // Animate Bebia running across the path
      let currentStepIndex = 0;
      let remainingEnemies = [...orderedTargets];

      const runInterval = setInterval(() => {
        if (currentStepIndex >= pathSteps.length) {
          clearInterval(runInterval);

          // Absolute cleanup guarantee: if any enemies somehow remained, sweep and eliminate them
          if (remainingEnemies.length > 0) {
            remainingEnemies.forEach(enemy => {
              const isBoss = enemy.isBoss;
              setGrid(prevGrid => 
                prevGrid.map((row, y) => 
                  row.map((c, x) => (x === enemy.x && y === enemy.y ? 'G' : c))
                )
              );
              setGoldValues(prev => ({
                ...prev,
                [`${enemy.x},${enemy.y}`]: isBoss ? 50 : Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
              }));
              setMonstersKilled(prev => prev + 1);
              setScore(prev => prev + (isBoss ? 100 : 20));
              setExplosionPositions(prev => [...prev, { x: enemy.x, y: enemy.y }]);
              setTimeout(() => {
                setExplosionPositions(prev => prev.filter(pos => !(pos.x === enemy.x && pos.y === enemy.y)));
              }, 250);
            });
          }

          // 100% guarantee all enemies are cleared from state
          setEnemies([]);
          enemiesRef.current = [];
          setBebiaRunnerPos(null);
          setIsBebiaActive(false);
          setUltimatePhase('NONE');
          setLog(prev => [lang === 'en' ? "🇬🇪 All enemies turned to gold! Georgia is triumphant!" : "🇬🇪 ყველა მტერი ოქროდ იქცა! საქართველო იმარჯვებს!", ...prev]);
          return;
        }

        const step = pathSteps[currentStepIndex];
        setBebiaRunnerPos(step);

        // Check if an enemy is at this position
        const hitIdx = remainingEnemies.findIndex(e => e.x === step.x && e.y === step.y);
        if (hitIdx !== -1) {
          const enemy = remainingEnemies.splice(hitIdx, 1)[0];

          // Trigger explosion flash at enemy tile
          setExplosionPositions(prev => [...prev, { x: enemy.x, y: enemy.y }]);
          setTimeout(() => {
            setExplosionPositions(prev => prev.filter(pos => !(pos.x === enemy.x && pos.y === enemy.y)));
          }, 250);

          // Play Bebia voice clip randomly
          playBebiaVoice();

          // Transform cell to gold
          setGrid(prevGrid => 
            prevGrid.map((row, y) => 
              row.map((c, x) => (x === step.x && y === step.y ? 'G' : c))
            )
          );

          // Add gold value
          const isBoss = enemy.isBoss;
          setGoldValues(prev => ({
            ...prev,
            [`${enemy.x},${enemy.y}`]: isBoss ? 50 : Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
          }));

          setMonstersKilled(prev => prev + 1);
          setScore(prev => prev + (isBoss ? 100 : 20));
          if (isBoss) {
            setLog(prev => [
              lang === 'en'
                ? "👑 The Vault Warlord was turned into pure gold by Bebia! The exit portal is now open!"
                : "👑 ვაულტის მბრძანებელი ბებიამ სუფთა ოქროდ აქცია! გასასვლელი პორტალი გაიხსნა!",
              ...prev
            ]);
          } else {
            setLog(prev => [lang === 'en' ? "💥 Exploded enemy into gold!" : "💥 მტერი ოქროდ იქცა!", ...prev]);
          }

          // Remove enemy from state
          setEnemies(prev => {
            const next = prev.filter(e => e.id !== enemy.id);
            enemiesRef.current = next;
            return next;
          });
        }

        currentStepIndex++;
      }, 120);
    }, 2000);
  }, [gameState, isAnimating, isBebiaActive, isBossIntro, enemies, lang, grid, playerPosition, currentLevel, getBresenhamPath, playBebiaVoice, ultimateCharges]);

  const triggerSopoUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isSopoActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en' 
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor." 
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.", 
        ...prev
      ]);
      return;
    }
    if (enemies.length === 0) {
      setLog(prev => [lang === 'en' ? "No targets to propose to!" : "მოსახიბლი მტერი არ არის!", ...prev]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsSopoActive(true);
    setUltimatePhase('FRIGHTENED');
    setLog(prev => [
      lang === 'en' 
        ? "💍 Sopo Proposal Ultimate Activated! 💖" 
        : "💍 სოფოს ძალა გააქტიურებულია! 💖", 
      ...prev
    ]);
    setLog(prev => [
      lang === 'en' 
        ? "😍 Monsters are charmed by Sopo's beauty and grace! They wander in awe!" 
        : "😍 მონსტრები მოიხიბლნენ სოფოს სილამაზითა და მადლით! ისინი გაოცებულები დადიან!", 
      ...prev
    ]);

    try {
      if (audioSopoWinsRef.current) {
        audioSopoWinsRef.current.currentTime = 0;
        audioSopoWinsRef.current.volume = 1.0;
        audioSopoWinsRef.current.play()
          .then(() => setIsSopoAudioPlaying(true))
          .catch(e => console.warn("Failed to play Sopo ultimate sound:", e));
      }
    } catch (e) {
      console.warn("Audio playback failed", e);
    }

    // Spawn Dominick 🤵🏻‍♂️ at closest open cell to center (7,7)
    let domX = 7, domY = 7;
    let foundCell = false;
    const queue: Position[] = [{ x: 7, y: 7 }];
    const visited = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));
    visited[7][7] = true;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (
        grid[curr.y] &&
        grid[curr.y][curr.x] === '.' &&
        !(curr.x === playerPosition.x && curr.y === playerPosition.y) &&
        !enemies.some(e => e.x === curr.x && e.y === curr.y)
      ) {
        domX = curr.x;
        domY = curr.y;
        foundCell = true;
        break;
      }
      const neighbors = [
        { x: curr.x + 1, y: curr.y },
        { x: curr.x - 1, y: curr.y },
        { x: curr.x, y: curr.y + 1 },
        { x: curr.x, y: curr.y - 1 }
      ];
      for (const n of neighbors) {
        if (n.x >= 0 && n.x < GRID_SIZE && n.y >= 0 && n.y < GRID_SIZE && !visited[n.y][n.x]) {
          visited[n.y][n.x] = true;
          queue.push(n);
        }
      }
    }
    const domPos = foundCell ? { x: domX, y: domY } : { x: 7, y: 7 };
    setDominickPosition(domPos);

    // Start charmed sway movement interval
    const intervalId = setInterval(() => {
      setEnemies(prevEnemies => {
        const next = prevEnemies.map(e => {
          const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
          ];
          const shuffled = dirs.sort(() => Math.random() - 0.5);
          for (const d of shuffled) {
            const nx = e.x + d.dx;
            const ny = e.y + d.dy;
            if (grid[ny] && grid[ny][nx] !== '#' && !(nx === playerPosition.x && ny === playerPosition.y) && !(nx === domPos.x && ny === domPos.y)) {
              return { ...e, x: nx, y: ny };
            }
          }
          return e;
        });
        enemiesRef.current = next;
        return next;
      });
    }, 200);

    // After 2.8 seconds of charmed walking, proceed to proposing phase
    setTimeout(() => {
      clearInterval(intervalId);
      setUltimatePhase('PROPOSING');

      // Calculate path from Sopo's current position to Dominick's position
      const segmentToDom = getBresenhamPath(playerPosition.x, playerPosition.y, domPos.x, domPos.y);
      const pathToDom = [...segmentToDom];
      // Pop last step if it exactly lands on Dominick so Sopo stops adjacent to him
      if (pathToDom.length > 0 && pathToDom[pathToDom.length - 1].x === domPos.x && pathToDom[pathToDom.length - 1].y === domPos.y) {
        pathToDom.pop();
      }

      let stepIdx = 0;
      setSopoRunnerPos(playerPosition);

      const runToDomInterval = setInterval(() => {
        if (stepIdx >= pathToDom.length) {
          clearInterval(runToDomInterval);
          
          // Reach proposal spot: kneel and propose!
          setLog(prev => [
            lang === 'en' 
              ? "💍 Sopo drops to one knee and proposes to Dominick!" 
              : "💍 სოფო მუხლზე იჩოქებს და დომინიკს ხელს სთხოვს!", 
            ...prev
          ]);
          playLaserSound(); // chime sound

          // Wait 1.5 seconds in proposal stance, then transition to vanquishing!
          setTimeout(() => {
            // Transition to Phase 3: Vanquishing!
            setUltimatePhase('VANQUISHING');
            setLog(prev => [
              lang === 'en' 
                ? "😭 The love-struck enemies fall to their knees in despair as Sopo vanquishes them!" 
                : "😭 სიყვარულით დაზაფრული მტრები მუხლებზე ეცემიან სასოწარკვეთილებაში, როცა სოფო მათ ამარცხებს!", 
              ...prev
            ]);

            const currentEnemies = enemiesRef.current;
            if (currentEnemies.length === 0) {
              setIsSopoActive(false);
              setUltimatePhase('NONE');
              setDominickPosition(null);
              return;
            }

            // Path starting from current proposal position (end of pathToDom or playerPosition)
            const finalProposalPos = pathToDom.length > 0 ? pathToDom[pathToDom.length - 1] : playerPosition;
            let currentLoc = { ...finalProposalPos };
            const orderedTargets: Enemy[] = [];
            const remainingTargets = [...currentEnemies];
            while (remainingTargets.length > 0) {
              let closestIdx = 0;
              let minDistance = Infinity;
              for (let i = 0; i < remainingTargets.length; i++) {
                const t = remainingTargets[i];
                const dist = Math.abs(t.x - currentLoc.x) + Math.abs(t.y - currentLoc.y);
                if (dist < minDistance) {
                  minDistance = dist;
                  closestIdx = i;
                }
              }
              const closest = remainingTargets.splice(closestIdx, 1)[0];
              orderedTargets.push(closest);
              currentLoc = { x: closest.x, y: closest.y };
            }

            // Build path visiting all enemies
            let pathSteps: Position[] = [];
            let lastPos = { ...finalProposalPos };
            orderedTargets.forEach(target => {
              const segment = getBresenhamPath(lastPos.x, lastPos.y, target.x, target.y);
              pathSteps = [...pathSteps, ...segment, { x: target.x, y: target.y }];
              lastPos = { x: target.x, y: target.y };
            });

            let currentStepIndex = 0;
            let remainingEnemies = [...currentEnemies];

            const stepInterval = setInterval(() => {
              if (currentStepIndex >= pathSteps.length) {
                clearInterval(stepInterval);
                if (remainingEnemies.length > 0) {
                  remainingEnemies.forEach(enemy => {
                    const isBoss = enemy.isBoss;
                    setGrid(prevGrid =>
                      prevGrid.map((row, y) =>
                        row.map((cell, x) => (x === enemy.x && y === enemy.y ? 'G' : cell))
                      )
                    );
                    setGoldValues(prev => ({
                      ...prev,
                      [`${enemy.x},${enemy.y}`]: isBoss ? 50 : Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
                    }));
                    setMonstersKilled(prev => prev + 1);
                    setScore(prev => prev + (isBoss ? 100 : 20));
                  });
                }
                setEnemies([]);
                enemiesRef.current = [];
                setSopoRunnerPos(null);
                setDominickPosition(null);
                setUltimatePhase('FLAG');

                const minCardDisplayMs = 10000;
                const cardShowTime = Date.now();
                let hasEnded = false;
                const endUltimate = () => {
                  if (hasEnded) return;
                  hasEnded = true;
                  sopoProposalDismissRef.current = null;
                  if (proposalVideoRef.current) {
                    proposalVideoRef.current.pause();
                  }
                  if (audioSopoWinsRef.current) {
                    audioSopoWinsRef.current.onended = null;
                    audioSopoWinsRef.current.pause();
                    audioSopoWinsRef.current.currentTime = 0;
                    audioSopoWinsRef.current.volume = 1.0;
                  }
                  setIsSopoActive(false);
                  setUltimatePhase('NONE');
                  setIsSopoAudioPlaying(false);
                  
                  const elapsed = Date.now() - cardShowTime;
                  setLog(prev => [
                    lang === 'en' 
                      ? `✨ Sopo is unmatched in Beauty or Battle! (Proposal video played for ${(elapsed / 1000).toFixed(1)}s)` 
                      : `✨ სოფო შეუდარებელია სილამაზესა და ბრძოლაში! (ვიდეო გამოჩნდა ${(elapsed / 1000).toFixed(1)}წმ)`, 
                    ...prev
                  ]);
                };

                sopoProposalDismissRef.current = endUltimate;

                // Lower Sopo_Wins song to 30% volume so proposal video audio plays simultaneously
                if (audioSopoWinsRef.current) {
                  audioSopoWinsRef.current.volume = 0.3;
                  if (audioSopoWinsRef.current.paused) {
                    audioSopoWinsRef.current.play().catch(() => {});
                    setIsSopoAudioPlaying(true);
                  }
                }

                // Safety fallback: if video doesn't end naturally within 11s, return to game
                setTimeout(() => {
                  if (!hasEnded) {
                    endUltimate();
                  }
                }, minCardDisplayMs + 1000);
                return;
              }

              const nextPos = pathSteps[currentStepIndex];
              setSopoRunnerPos(nextPos);

              const hitEnemyIdx = remainingEnemies.findIndex(e => e.x === nextPos.x && e.y === nextPos.y);
              if (hitEnemyIdx !== -1) {
                const enemy = remainingEnemies[hitEnemyIdx];
                remainingEnemies.splice(hitEnemyIdx, 1);

                // Trigger heart explosion
                setExplosionPositions(prev => [...prev, { x: enemy.x, y: enemy.y }]);
                setTimeout(() => {
                  setExplosionPositions(prev => prev.filter(pos => !(pos.x === enemy.x && pos.y === enemy.y)));
                }, 250);

                // Turn enemy spot to heart G
                setGrid(prevGrid => {
                  const newGrid = prevGrid.map((row, y) =>
                    row.map((cell, x) => (x === enemy.x && y === enemy.y ? 'G' : cell))
                  );
                  return newGrid;
                });
                const isBoss = enemy.isBoss;
                setGoldValues(prev => ({
                  ...prev,
                  [`${enemy.x},${enemy.y}`]: isBoss ? 50 : Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
                }));

                // Play sound
                playLaserSound();

                // Update score & log
                setMonstersKilled(prev => prev + 1);
                setScore(prev => prev + (isBoss ? 100 : 20));
                if (isBoss) {
                  setLog(prev => [
                    lang === 'en'
                      ? "🏆 The Vault Warlord was overwhelmed by Sopo's love & grace! (+100 pts) Exit unlocked!"
                      : "🏆 ვაულტის მბრძანებელი მოიხიბლა სოფოს სიყვარულით და დაეცა! (+100 ქულა) გასასვლელი ღიაა!",
                    ...prev
                  ]);
                } else {
                  setLog(prev => [
                    lang === 'en' 
                      ? "💥 Invader vanquished by Sopo's unmatched grace! (+20 pts)" 
                      : "💥 დამპყრობელი განადგურდა სოფოს შეუდარებელი მადლით! (+20 ქულა)", 
                    ...prev
                  ]);
                }

                // Remove enemy
                setEnemies(prev => {
                  const next = prev.filter(e => e.id !== enemy.id);
                  enemiesRef.current = next;
                  return next;
                });
              }

              currentStepIndex++;
            }, 180);

          }, 1500);
          return;
        }

        setSopoRunnerPos(pathToDom[stepIdx]);
        stepIdx++;
      }, 180);

    }, 2800);
  }, [gameState, isAnimating, isSopoActive, isBossIntro, enemies, lang, grid, playerPosition, getBresenhamPath, playLaserSound, audioSopoWinsRef, setIsSopoAudioPlaying, ultimateCharges]);

  // --- RETRO COIN PICKUP SOUND ---
  const playCoinSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Retro 8-bit coin chime: B5 (987.77Hz) then E6 (1318.51Hz)
      osc.frequency.setValueAtTime(987.77, ctx.currentTime);
      osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch (e) {
      console.warn("Web Audio coin sound failed", e);
    }
  }, []);

  // --- RETRO BORJOMI HEALING SOUND ---
  const playBorjomiSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 sparkling arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.2);
      });
    } catch (e) {
      console.warn("Web Audio borjomi sound failed", e);
    }
  }, []);

  // --- RETRO CHURCHKHELA SHIELD SOUND ---
  const playShieldSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc2.type = 'triangle';
      
      osc.frequency.setValueAtTime(330, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      
      osc2.frequency.setValueAtTime(440, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc2.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.warn("Web Audio shield sound failed", e);
    }
  }, []);

  // --- RETRO KHINKALI FEAST POWER-UP SOUND ---
  const playKhinkaliSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Warm energetic rising brassy chord: D4 -> F#4 -> A4 -> D5
      const notes = [293.66, 369.99, 440.0, 587.33];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, ctx.currentTime + idx * 0.055);
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.055);
        gain.gain.setValueAtTime(0.11, ctx.currentTime + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.055 + 0.24);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.055);
        osc.stop(ctx.currentTime + idx * 0.055 + 0.24);
      });
    } catch (e) {
      console.warn("Web Audio khinkali sound failed", e);
    }
  }, []);

  // --- RETRO QVEVRI SAPERAVI SUPRA BOOST SOUND ---
  const playSaperaviSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Wine glass clink + celebratory rising fanfare
      const clinkOsc = ctx.createOscillator();
      const clinkGain = ctx.createGain();
      clinkOsc.type = 'sine';
      clinkOsc.frequency.setValueAtTime(1760, ctx.currentTime);
      clinkOsc.frequency.exponentialRampToValueAtTime(1568, ctx.currentTime + 0.14);
      clinkGain.gain.setValueAtTime(0.15, ctx.currentTime);
      clinkGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      clinkOsc.connect(clinkGain);
      clinkGain.connect(ctx.destination);
      clinkOsc.start(ctx.currentTime);
      clinkOsc.stop(ctx.currentTime + 0.18);

      const chord = [392.0, 493.88, 587.33, 783.99, 987.77]; // G4, B4, D5, G5, B5
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + 0.08 + idx * 0.05);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + 0.08 + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08 + idx * 0.05 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + 0.08 + idx * 0.05);
        osc.stop(ctx.currentTime + 0.08 + idx * 0.05 + 0.28);
      });
    } catch (e) {
      console.warn("Web Audio saperavi sound failed", e);
    }
  }, []);

  // --- RETRO SUPRA CRIT HIT SOUND ---
  const playCritSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const freqs = [659.25, 987.77, 1318.51];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.03);
        gain.gain.setValueAtTime(0.09, ctx.currentTime + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.03 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.03);
        osc.stop(ctx.currentTime + idx * 0.03 + 0.14);
      });
    } catch (e) {
      console.warn("Web Audio crit sound failed", e);
    }
  }, []);

  // --- RETRO CAMERA FLASH SOUND (IRINKA ULTIMATE) ---
  const playCameraFlashSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Mechanical shutter snap (short white noise burst)
      const bufSize = Math.floor(ctx.sampleRate * 0.08);
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.28, ctx.currentTime);
      nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      noise.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(ctx.currentTime);

      // Rising flash capacitor whine + dazzling chime
      const whine = ctx.createOscillator();
      const wGain = ctx.createGain();
      whine.type = 'sine';
      whine.frequency.setValueAtTime(900, ctx.currentTime + 0.04);
      whine.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.32);
      wGain.gain.setValueAtTime(0.14, ctx.currentTime + 0.04);
      wGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.36);
      whine.connect(wGain);
      wGain.connect(ctx.destination);
      whine.start(ctx.currentTime + 0.04);
      whine.stop(ctx.currentTime + 0.36);
    } catch (e) {
      console.warn("Web Audio camera flash sound failed", e);
    }
  }, []);

  // --- RETRO CHAPTER STORM SOUND (CHRISTINE ULTIMATE) ---
  const playChapterStormSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Cascading arcane lightning arpeggio
      const notes = [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq * 2, ctx.currentTime + idx * 0.055);
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.055);
        gain.gain.setValueAtTime(0.11, ctx.currentTime + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.055 + 0.24);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.055);
        osc.stop(ctx.currentTime + idx * 0.055 + 0.24);
      });
    } catch (e) {
      console.warn("Web Audio chapter storm sound failed", e);
    }
  }, []);

  // --- RETRO FOX DASH & DODGE SOUNDS (RENE ULTIMATE) ---
  const playFoxDashSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Swift whoosh sweep + critical blade zing
      const whoosh = ctx.createOscillator();
      const wGain = ctx.createGain();
      whoosh.type = 'triangle';
      whoosh.frequency.setValueAtTime(220, ctx.currentTime);
      whoosh.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.14);
      wGain.gain.setValueAtTime(0.16, ctx.currentTime);
      wGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      whoosh.connect(wGain);
      wGain.connect(ctx.destination);
      whoosh.start(ctx.currentTime);
      whoosh.stop(ctx.currentTime + 0.18);

      const slash = ctx.createOscillator();
      const sGain = ctx.createGain();
      slash.type = 'sawtooth';
      slash.frequency.setValueAtTime(1400, ctx.currentTime + 0.14);
      slash.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.30);
      sGain.gain.setValueAtTime(0.16, ctx.currentTime + 0.14);
      sGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      slash.connect(sGain);
      sGain.connect(ctx.destination);
      slash.start(ctx.currentTime + 0.14);
      slash.stop(ctx.currentTime + 0.32);
    } catch (e) {
      console.warn("Web Audio fox dash sound failed", e);
    }
  }, []);

  const playDodgeSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1040, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Web Audio dodge sound failed", e);
    }
  }, []);

  // --- RETRO KHEVSURIAN PHALANX SHOCKWAVE SOUND (SANDRO ULTIMATE) ---
  const playPhalanxSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Metallic shield clang + deep shockwave boom
      const clang = ctx.createOscillator();
      const cGain = ctx.createGain();
      clang.type = 'square';
      clang.frequency.setValueAtTime(640, ctx.currentTime);
      clang.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.2);
      cGain.gain.setValueAtTime(0.16, ctx.currentTime);
      cGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      clang.connect(cGain);
      cGain.connect(ctx.destination);
      clang.start(ctx.currentTime);
      clang.stop(ctx.currentTime + 0.22);

      const boom = ctx.createOscillator();
      const bGain = ctx.createGain();
      boom.type = 'sawtooth';
      boom.frequency.setValueAtTime(130, ctx.currentTime + 0.04);
      boom.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.42);
      bGain.gain.setValueAtTime(0.24, ctx.currentTime + 0.04);
      bGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.44);
      boom.connect(bGain);
      bGain.connect(ctx.destination);
      boom.start(ctx.currentTime + 0.04);
      boom.stop(ctx.currentTime + 0.44);
    } catch (e) {
      console.warn("Web Audio phalanx sound failed", e);
    }
  }, []);

  // --- RETRO ULTIMATE CHARGE PICKUP SOUND ---
  const playUltimatePickupSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const notes = [440, 554.37, 659.25, 880, 1108.73]; // A4, C#5, E5, A5, C#6 radiant fanfare arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + idx * 0.05 + 0.25);
      });
    } catch (e) {
      console.warn("Web Audio ultimate pickup sound failed", e);
    }
  }, []);

  // --- RETRO SECRET ROOM CRACKED WALL EXPLOSION SOUND ---
  const playSecretRoomExplosionSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // 1. Low rumble & rubble crumbling noise
      const bufferSize = ctx.sampleRate * 0.45;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.4);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(ctx.currentTime);
      noise.stop(ctx.currentTime + 0.45);

      // Low frequency wall shatter boom
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boomOsc.type = 'sawtooth';
      boomOsc.frequency.setValueAtTime(140, ctx.currentTime);
      boomOsc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.35);
      boomGain.gain.setValueAtTime(0.3, ctx.currentTime);
      boomGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      boomOsc.connect(boomGain);
      boomGain.connect(ctx.destination);
      boomOsc.start(ctx.currentTime);
      boomOsc.stop(ctx.currentTime + 0.35);

      // 2. Secret Discovery Fanfare Chime arpeggio: C5, E5, G5, B5, C6
      const chimeNotes = [523.25, 659.25, 783.99, 987.77, 1046.50];
      chimeNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + 0.12 + idx * 0.06);
        gain.gain.setValueAtTime(0.16, ctx.currentTime + 0.12 + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12 + idx * 0.06 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + 0.12 + idx * 0.06);
        osc.stop(ctx.currentTime + 0.12 + idx * 0.06 + 0.3);
      });
    } catch (e) {
      console.warn("Web Audio secret room sound failed", e);
    }
  }, []);

  // --- RETRO TELEPORT / MYSTICAL PORTAL SOUND ---
  const playTeleportSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Shimmering mystical teleport arpeggio sweep
      const freqs = [330, 440, 554.37, 659.25, 880, 1108.73, 1318.51];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.035);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + idx * 0.035 + 0.22);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.035);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + idx * 0.035 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.035 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.035);
        osc.stop(ctx.currentTime + idx * 0.035 + 0.25);
      });
    } catch (e) {
      console.warn("Web Audio teleport sound failed", e);
    }
  }, []);

  // --- SECRET ROOM TELEPORTATION & BONUS LEVEL ---
  const enterSecretRoom = useCallback((portalX: number, portalY: number) => {
    playTeleportSound();

    // 1. Save previous dungeon floor state to restore upon return
    savedFloorStateRef.current = {
      level: currentLevel,
      grid: grid.map(row => [...row]),
      enemies: enemies.map(e => ({ ...e })),
      goldValues: { ...goldValues },
      portalPos: { x: portalX, y: portalY }
    };

    setIsSecretRoom(true);
    setScore(prev => prev + 50); // +50 bonus points for discovering secret room!

    // 2. Build 15x15 grand vaulted treasure chamber
    const vaultGrid: string[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill('#'));
    const vaultGoldValues: Record<string, number> = {};

    for (let y = 2; y <= 12; y++) {
      for (let x = 2; x <= 12; x++) {
        vaultGrid[y][x] = '.';
      }
    }

    // Grand architectural stone pillars
    const pillars = [
      { x: 5, y: 5 }, { x: 5, y: 9 },
      { x: 9, y: 5 }, { x: 9, y: 9 }
    ];
    for (const p of pillars) {
      vaultGrid[p.y][p.x] = '#';
    }

    // Player spawn & Return Portal
    const startX = 3, startY = 7;
    const exitX = 11, exitY = 7;
    vaultGrid[exitY][exitX] = 'S';

    // Eligible prize positions in the chamber
    const prizePositions: Position[] = [];
    for (let y = 3; y <= 11; y++) {
      for (let x = 3; x <= 11; x++) {
        if (
          vaultGrid[y][x] === '.' &&
          !(x === startX && y === startY) &&
          !(x === exitX && y === exitY)
        ) {
          prizePositions.push({ x, y });
        }
      }
    }
    // Shuffle positions
    prizePositions.sort(() => Math.random() - 0.5);

    // 1. Borjomi Mineral Water (2 full heal bottles)
    for (let i = 0; i < 2 && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'B';
    }

    // 2. Churchkhela Power Shield (2 shields)
    for (let i = 0; i < 2 && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'C';
    }

    // 2b. Khinkali Feast (2 feasts)
    for (let i = 0; i < 2 && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'K';
    }

    // 2c. Qvevri Saperavi Supra Wine (1-2 bottles)
    for (let i = 0; i < 2 && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'V';
    }

    // 3. Ultimate Power Charge Scrolls (2 charges)
    for (let i = 0; i < 2 && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'U';
    }

    // 4. Legendary Relic Cache (+100 gold points!)
    if (prizePositions.length > 0) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'G';
      vaultGoldValues[`${pos.x},${pos.y}`] = 100;
    }

    // 5. Random High-Value Gold Treasures (6 to 8 piles, 40-75 pts each)
    const goldCount = Math.floor(Math.random() * 3) + 6;
    for (let i = 0; i < goldCount && prizePositions.length > 0; i++) {
      const pos = prizePositions.pop()!;
      vaultGrid[pos.y][pos.x] = 'G';
      vaultGoldValues[`${pos.x},${pos.y}`] = Math.floor(Math.random() * 36) + 40;
    }

    setGrid(vaultGrid);
    setEnemies([]);
    setGoldValues(vaultGoldValues);
    setPlayerPosition({ x: startX, y: startY });
    setExplosionPositions([{ x: startX, y: startY }]);
    setTimeout(() => setExplosionPositions([]), 350);

    setLog(prev => [TRANSLATIONS[lang].secretPortalEnterLog, ...prev]);
  }, [currentLevel, grid, enemies, goldValues, lang, playTeleportSound]);

  // --- RETURN FROM SECRET ROOM TO PREVIOUS FLOOR ---
  const returnFromSecretRoom = useCallback(() => {
    playTeleportSound();

    const saved = savedFloorStateRef.current;
    if (!saved) return;

    // Remove the secret portal tile from the saved grid so it cannot be re-entered
    const restoredGrid = saved.grid.map((row, y) =>
      row.map((cell, x) => (x === saved.portalPos.x && y === saved.portalPos.y ? '.' : cell))
    );

    setGrid(restoredGrid);
    setEnemies(saved.enemies);
    setGoldValues(saved.goldValues);
    setCurrentLevel(saved.level);
    setPlayerPosition(saved.portalPos);
    setIsSecretRoom(false);
    savedFloorStateRef.current = null;

    setExplosionPositions([saved.portalPos]);
    setTimeout(() => setExplosionPositions([]), 350);

    setLog(prev => [TRANSLATIONS[lang].secretPortalReturnLog(saved.level), ...prev]);
  }, [lang, playTeleportSound]);

  // --- BREAK CRACKED WALL ACTION ---
  const breakCrackedWall = useCallback((wx: number, wy: number) => {
    setGrid(prevGrid => {
      if (!prevGrid[wy] || prevGrid[wy][wx] !== 'W') return prevGrid;
      const nextGrid = prevGrid.map((row, y) =>
        row.map((cell, x) => (x === wx && y === wy ? '.' : cell))
      );
      return nextGrid;
    });

    playSecretRoomExplosionSound();
    setExplosionPositions([{ x: wx, y: wy }]);
    setTimeout(() => {
      setExplosionPositions(prev => prev.filter(pos => !(pos.x === wx && pos.y === wy)));
    }, 350);

    setScore(prev => prev + 50);
    setLog(prev => [TRANSLATIONS[lang].secretRoomDiscoveredLog, ...prev]);
  }, [lang, playSecretRoomExplosionSound]);

  // --- SHARED DEFEAT REWARDS HELPER FOR CLASS ULTIMATES ---
  const grantUltimateDefeatRewards = useCallback((defeated: Enemy, logs: string[]) => {
    const currentT = TRANSLATIONS[lang];
    if (defeated.isBoss) {
      logs.unshift(currentT.bossDefeatedLog);
      setScore(prev => prev + 100);

      const adjacentDeltas = [
        [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]
      ];
      const lootTiles: [number, number][] = [];
      for (const [dx, dy] of adjacentDeltas) {
        const lx = defeated.x + dx;
        const ly = defeated.y + dy;
        if (grid[ly] && grid[ly][lx] === '.') {
          lootTiles.push([lx, ly]);
          if (lootTiles.length >= 4) break;
        }
      }
      if (lootTiles.length > 0) {
        setGrid(prevGrid => prevGrid.map((row, y) =>
          row.map((cell, x) => (lootTiles.some(([lx, ly]) => lx === x && ly === y) ? 'G' : cell))
        ));
        setGoldValues(prev => {
          const added: Record<string, number> = {};
          lootTiles.forEach(([lx, ly]) => {
            added[`${lx},${ly}`] = Math.floor(Math.random() * 20) + 25;
          });
          return { ...prev, ...added };
        });
      }
    } else {
      logs.unshift(currentT.enemyDefeatedLog);
      setScore(prev => prev + 20);
    }

    setMonstersKilled(prev => prev + 1);

    const dropsUltimate = !defeated.isBoss && Math.random() < 0.15;
    if (dropsUltimate) {
      setGrid(prevGrid => prevGrid.map((row, y) =>
        row.map((cell, x) => (x === defeated.x && y === defeated.y ? 'U' : cell))
      ));
      logs.unshift(
        lang === 'en'
          ? '⚡ The enemy dropped an Ultimate Charge!'
          : '⚡ მტერმა ულტიმატუმის დამუხტვა დააგდო!'
      );
    }
  }, [grid, lang]);

  // --- IRINKA (ROGUE) ULTIMATE: CAMERA FLASH ---
  const triggerIrinkaUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en'
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor."
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.",
        ...prev
      ]);
      return;
    }

    // Scan floor for cracked walls ('W') and secret portals ('R')
    const secretTiles: Position[] = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (grid[y] && (grid[y][x] === 'W' || grid[y][x] === 'R')) {
          secretTiles.push({ x, y });
        }
      }
    }

    if (enemies.length === 0 && secretTiles.length === 0) {
      setLog(prev => [
        lang === 'en'
          ? "📸 No enemies or hidden secrets detected on this floor!"
          : "📸 ამ დონეზე არც მტრებია და არც დამალული საიდუმლოებები!",
        ...prev
      ]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsAnimating(true);
    setActiveClassOverlay('CAMERA_FLASH');
    playCameraFlashSound();
    setSecretsRevealed(true);

    // Blind & freeze all enemies for 3 turns
    const stunnedEnemies = enemies.map(e => ({
      ...e,
      stunTurns: Math.max(e.stunTurns || 0, 3)
    }));
    setEnemies(stunnedEnemies);
    enemiesRef.current = stunnedEnemies;

    // Flash bursts on all enemies and secret tiles
    const flashPoints: Position[] = [
      ...stunnedEnemies.map(e => ({ x: e.x, y: e.y })),
      ...secretTiles
    ];
    setExplosionPositions(flashPoints);

    const newLogs: string[] = [];
    if (secretTiles.length > 0) {
      newLogs.push(
        lang === 'en'
          ? `🔍 Flash revealed ${secretTiles.length} hidden secret ${secretTiles.length === 1 ? 'passage/portal' : 'passages/portals'} glowing on the floor!`
          : `🔍 ფლეშმა იატაკზე ${secretTiles.length} დამალული საიდუმლო კედელი/პორტალი გამოაჩინა!`
      );
    } else {
      newLogs.push(
        lang === 'en'
          ? `🔍 Flash scanned the chamber — no hidden cracked walls or rifts on this floor.`
          : `🔍 ფლეშმა შეამოწმა ოთახი — ამ დონეზე დამალული კედელი ან პორტალი არ არის.`
      );
    }
    if (stunnedEnemies.length > 0) {
      newLogs.unshift(
        lang === 'en'
          ? `📸 IRINKA CAMERA FLASH! Blinded & froze all ${stunnedEnemies.length} invaders for 3 turns!`
          : `📸 ირინკას კამერის ფლეში! ყველა ${stunnedEnemies.length} მტერი დაბრმავდა და გაშეშდა 3 სვლით!`
      );
    }
    setLog(prev => [...newLogs, ...prev]);

    setTimeout(() => {
      setExplosionPositions([]);
      setActiveClassOverlay('NONE');
      setIsAnimating(false);
    }, 650);
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isBossIntro, ultimateCharges, grid, enemies, lang, playCameraFlashSound]);

  // --- CHRISTINE (MAGE) ULTIMATE: CHAPTER STORM ---
  const triggerChristineUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en'
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor."
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.",
        ...prev
      ]);
      return;
    }
    if (enemies.length === 0) {
      setLog(prev => [lang === 'en' ? "No enemies to unleash Chapter Storm on!" : "დასამარცხებელი მტერი არ არის!", ...prev]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsAnimating(true);
    setActiveClassOverlay('CHAPTER_STORM');
    playChapterStormSound();

    // Boost Christine's ATK by +10 for 6 turns
    setArcaneTurns(prev => prev + 6);

    // Pick up to 3 closest invaders
    const sortedTargets = [...enemies]
      .sort((a, b) => {
        const da = Math.hypot(a.x - playerPosition.x, a.y - playerPosition.y);
        const db = Math.hypot(b.x - playerPosition.x, b.y - playerPosition.y);
        return da - db;
      })
      .slice(0, 3);

    setLog(prev => [
      lang === 'en'
        ? `📖 CHRISTINE CHAPTER STORM! Arcane burst chains across ${sortedTargets.length} invaders & grants +10 ATK for 6 turns!`
        : `📖 ქრისტინეს თავების ქარიშხალი! მაგიური ტალღა უტევს ${sortedTargets.length} მტერს და გმატებთ +10 ATK 6 სვლით!`,
      ...prev
    ]);

    const workingEnemies = enemies.map(e => ({ ...e }));
    const effectiveAtk = playerStats.atk + (khinkaliTurns > 0 ? 8 : 0) + 10;
    const isSaperaviBoosted = saperaviTurns > 0;

    setProjectileColor('#00e5ff');
    let chainIdx = 0;
    let prevAnchor: Position = { ...playerPosition };

    const strikeNextTarget = () => {
      if (chainIdx >= sortedTargets.length) {
        setProjectilePath([]);
        setProjectileColor('');
        setExplosionPositions([]);
        setActiveClassOverlay('NONE');
        setIsAnimating(false);
        return;
      }

      const targetRef = sortedTargets[chainIdx];
      const seg = getBresenhamPath(prevAnchor.x, prevAnchor.y, targetRef.x, targetRef.y);
      setProjectilePath(seg.length > 0 ? seg : [{ x: targetRef.x, y: targetRef.y }]);
      setExplosionPositions([{ x: targetRef.x, y: targetRef.y }]);
      playLaserSound();

      const liveIdx = workingEnemies.findIndex(e => e.id === targetRef.id);
      if (liveIdx !== -1) {
        const target = workingEnemies[liveIdx];
        let dmg = Math.max(1, Math.floor(effectiveAtk * 1.6) - Math.floor(Math.random() * 4));
        const isCrit = isSaperaviBoosted && Math.random() < 0.65;
        if (isCrit) {
          dmg *= 2;
          playCritSound();
        }
        target.hp -= dmg;
        const stepLogs: string[] = [
          lang === 'en'
            ? `⚡ Chapter Storm arcs to ${getEnemyName(currentLevel, lang, target.isBoss)} for ${dmg} DMG!${isCrit ? ' (SUPRA CRIT!)' : ''}`
            : `⚡ თავების ქარიშხალი ურტყამს ${getEnemyName(currentLevel, lang, target.isBoss)}-ს ${dmg} ზიანით!${isCrit ? ' (სუფრის კრიტი!)' : ''}`
        ];

        if (target.hp <= 0) {
          workingEnemies.splice(liveIdx, 1);
          grantUltimateDefeatRewards(target, stepLogs);
        }

        setEnemies([...workingEnemies]);
        enemiesRef.current = [...workingEnemies];
        setLog(prev => [...stepLogs, ...prev]);
      }

      prevAnchor = { x: targetRef.x, y: targetRef.y };
      chainIdx++;
      setTimeout(strikeNextTarget, 220);
    };

    strikeNextTarget();
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isBossIntro, ultimateCharges, enemies, playerPosition, playerStats.atk, khinkaliTurns, saperaviTurns, currentLevel, lang, getBresenhamPath, playChapterStormSound, playLaserSound, playCritSound, grantUltimateDefeatRewards]);

  // --- RENE ULTIMATE: FOX DASH ---
  const triggerReneUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en'
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor."
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.",
        ...prev
      ]);
      return;
    }
    if (enemies.length === 0) {
      setLog(prev => [lang === 'en' ? "No enemies to ambush with Fox Dash!" : "დასამარცხებელი მტერი არ არის!", ...prev]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsAnimating(true);
    setActiveClassOverlay('FOX_DASH');
    playFoxDashSound();

    // Find nearest enemy
    const sorted = [...enemies].sort((a, b) => {
      const da = Math.hypot(a.x - playerPosition.x, a.y - playerPosition.y);
      const db = Math.hypot(b.x - playerPosition.x, b.y - playerPosition.y);
      return da - db;
    });
    const nearest = sorted[0];

    // Compute the tile directly behind the nearest enemy relative to Rene
    const dirX = Math.sign(nearest.x - playerPosition.x);
    const dirY = Math.sign(nearest.y - playerPosition.y);
    const idealBehind: Position = { x: nearest.x + dirX, y: nearest.y + dirY };

    const isWalkableForDash = (x: number, y: number) => {
      if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return false;
      const cell = grid[y]?.[x];
      if (!cell || cell === '#' || cell === 'W' || cell === 'R' || cell === 'S') return false;
      if (enemies.some(e => e.x === x && e.y === y)) return false;
      return true;
    };

    let dashDest: Position = { ...playerPosition };
    if (isWalkableForDash(idealBehind.x, idealBehind.y)) {
      dashDest = idealBehind;
    } else {
      // Fall back to adjacent tile around enemy farthest from Rene's original position (flank!)
      const adj = [
        { x: nearest.x - 1, y: nearest.y - 1 }, { x: nearest.x, y: nearest.y - 1 }, { x: nearest.x + 1, y: nearest.y - 1 },
        { x: nearest.x - 1, y: nearest.y },                                         { x: nearest.x + 1, y: nearest.y },
        { x: nearest.x - 1, y: nearest.y + 1 }, { x: nearest.x, y: nearest.y + 1 }, { x: nearest.x + 1, y: nearest.y + 1 },
      ].filter(p => isWalkableForDash(p.x, p.y));

      if (adj.length > 0) {
        adj.sort((a, b) => {
          const da = Math.hypot(a.x - playerPosition.x, a.y - playerPosition.y);
          const db = Math.hypot(b.x - playerPosition.x, b.y - playerPosition.y);
          return db - da;
        });
        dashDest = adj[0];
      }
    }

    const trail = getBresenhamPath(playerPosition.x, playerPosition.y, dashDest.x, dashDest.y);
    setProjectileColor('#e040fb');
    setProjectilePath(trail.length > 0 ? trail : [dashDest]);

    // Move Rene behind the target and grant 2 turns of Evasion + Guaranteed Crits
    setPlayerPosition(dashDest);
    setEvasionTurns(prev => prev + 2);

    setTimeout(() => {
      setProjectilePath([]);
      setExplosionPositions([{ x: nearest.x, y: nearest.y }]);
      playCritSound();

      const workingEnemies = enemies.map(e => ({ ...e }));
      const liveIdx = workingEnemies.findIndex(e => e.id === nearest.id);
      const effectiveAtk = playerStats.atk + (khinkaliTurns > 0 ? 8 : 0);
      const backstabDmg = Math.max(1, Math.floor(effectiveAtk * 2.5));
      const newLogs: string[] = [];

      if (liveIdx !== -1) {
        const target = workingEnemies[liveIdx];
        target.hp -= backstabDmg;
        newLogs.push(
          lang === 'en'
            ? `🦊⚡ RENE FOX DASH! Darted behind ${getEnemyName(currentLevel, lang, target.isBoss)} for a guaranteed ${backstabDmg} CRIT & 2 turns of Evasion!`
            : `🦊⚡ რენეს მელიის ნახტომი! ზურგიდან გარანტირებული ${backstabDmg} კრიტიკული დარტყმა და 2 სვლით აცილება!`
        );
        if (target.hp <= 0) {
          workingEnemies.splice(liveIdx, 1);
          grantUltimateDefeatRewards(target, newLogs);
        }
        setEnemies(workingEnemies);
        enemiesRef.current = workingEnemies;
      }

      setLog(prev => [...newLogs, ...prev]);

      setTimeout(() => {
        setExplosionPositions([]);
        setProjectileColor('');
        setActiveClassOverlay('NONE');
        setIsAnimating(false);
      }, 240);
    }, 180);
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isBossIntro, ultimateCharges, enemies, playerPosition, grid, playerStats.atk, khinkaliTurns, currentLevel, lang, getBresenhamPath, playFoxDashSound, playCritSound, grantUltimateDefeatRewards]);

  // --- SANDRO ULTIMATE: KHEVSURIAN PHALANX ---
  const triggerSandroUltimate = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;
    if (ultimateCharges <= 0) {
      setLog(prev => [
        lang === 'en'
          ? "⚠️ No Ultimate charges remaining! Look for scrolls on the dungeon floor."
          : "⚠️ ულტიმატუმის ძალა ამოიწურა! მოძებნეთ გრაგნილები იატაკზე.",
        ...prev
      ]);
      return;
    }
    if (enemies.length === 0) {
      setLog(prev => [lang === 'en' ? "No enemies to knock back!" : "დასამარცხებელი მტერი არ არის!", ...prev]);
      return;
    }

    setUltimateCharges(prev => Math.max(0, prev - 1));
    setIsAnimating(true);
    setActiveClassOverlay('PHALANX');
    playPhalanxSound();

    // Grant temporary Khevsurian Phalanx Shield (+10 DEF for 6 turns)
    setPhalanxTurns(prev => prev + 6);

    // Expanding shockwave visual ring 1
    const ring1: Position[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const rx = playerPosition.x + dx;
        const ry = playerPosition.y + dy;
        if (rx >= 0 && rx < GRID_SIZE && ry >= 0 && ry < GRID_SIZE) {
          ring1.push({ x: rx, y: ry });
        }
      }
    }
    setExplosionPositions(ring1);

    setTimeout(() => {
      // Visual ring 2
      const ring2: Position[] = [];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== 2) continue;
          const rx = playerPosition.x + dx;
          const ry = playerPosition.y + dy;
          if (rx >= 0 && rx < GRID_SIZE && ry >= 0 && ry < GRID_SIZE) {
            ring2.push({ x: rx, y: ry });
          }
        }
      }
      setExplosionPositions(ring2);

      const workingEnemies = enemies.map(e => ({ ...e }));
      // Prioritize enemies within Chebyshev distance <= 5; if none are close, shockwave reaches all enemies on floor
      const nearbyIds = new Set(
        workingEnemies
          .filter(e => Math.max(Math.abs(e.x - playerPosition.x), Math.abs(e.y - playerPosition.y)) <= 5)
          .map(e => e.id)
      );
      const affectedIds = nearbyIds.size > 0 ? nearbyIds : new Set(workingEnemies.map(e => e.id));

      // Sort farthest first so knockback doesn't unnecessarily collide before outer enemies move
      workingEnemies.sort((a, b) => {
        const da = Math.hypot(a.x - playerPosition.x, a.y - playerPosition.y);
        const db = Math.hypot(b.x - playerPosition.x, b.y - playerPosition.y);
        return db - da;
      });

      const effectiveAtk = playerStats.atk + (khinkaliTurns > 0 ? 8 : 0);
      const isSaperaviBoosted = saperaviTurns > 0;
      const newLogs: string[] = [];
      let wallSlams = 0;
      let hitCount = 0;
      const crackedWallsBroken: Position[] = [];
      const defeatedList: Enemy[] = [];

      for (const enemy of workingEnemies) {
        if (!affectedIds.has(enemy.id)) continue;
        hitCount++;

        const pushX = Math.sign(enemy.x - playerPosition.x);
        const pushY = Math.sign(enemy.y - playerPosition.y);
        let slammed = false;

        // Push up to 2 tiles away from Sandro
        for (let step = 0; step < 2; step++) {
          const nx = enemy.x + pushX;
          const ny = enemy.y + pushY;
          const outOfBounds = nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE;
          const cell = !outOfBounds ? grid[ny]?.[nx] : '#';
          const hitOtherEnemy = !outOfBounds && workingEnemies.some(o => o.id !== enemy.id && o.hp > 0 && o.x === nx && o.y === ny);

          if (outOfBounds || cell === '#' || cell === 'W' || hitOtherEnemy) {
            slammed = true;
            if (!outOfBounds && cell === 'W') {
              crackedWallsBroken.push({ x: nx, y: ny });
            }
            break;
          } else if (cell !== 'R') {
            enemy.x = nx;
            enemy.y = ny;
          } else {
            slammed = true;
            break;
          }
        }

        let dmg = Math.max(1, Math.floor(effectiveAtk * 1.1));
        if (slammed) {
          wallSlams++;
          dmg += 18; // Bonus wall-slam stun damage!
          enemy.stunTurns = Math.max(enemy.stunTurns || 0, 2);
        }
        if (isSaperaviBoosted && Math.random() < 0.65) {
          dmg *= 2;
          playCritSound();
        }

        enemy.hp -= dmg;
        if (enemy.hp <= 0) {
          defeatedList.push(enemy);
        }
      }

      // Break any cracked walls that enemies were slammed into!
      crackedWallsBroken.forEach(w => breakCrackedWall(w.x, w.y));

      const survivingEnemies = workingEnemies.filter(e => e.hp > 0);
      defeatedList.forEach(defeated => {
        grantUltimateDefeatRewards(defeated, newLogs);
      });

      newLogs.unshift(
        lang === 'en'
          ? `🛡️ SANDRO KHEVSURIAN PHALANX! Shockwave blasted ${hitCount} invaders (${wallSlams} slammed into walls for +18 stun DMG!) & granted +10 DEF Shield (6 turns)!`
          : `🛡️ სანდროს ხევსურული ფალანგა! დარტყმის ტალღამ მოიგერია ${hitCount} მტერი (${wallSlams} კედელს შეეჯახა +18 ზიანით და გაშეშებით!) +10 DEF ფარი (6 სვლა)!`
      );

      setEnemies(survivingEnemies);
      enemiesRef.current = survivingEnemies;
      setLog(prev => [...newLogs, ...prev]);

      setTimeout(() => {
        setExplosionPositions([]);
        setActiveClassOverlay('NONE');
        setIsAnimating(false);
      }, 280);
    }, 170);
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isBossIntro, ultimateCharges, enemies, playerPosition, grid, playerStats.atk, khinkaliTurns, saperaviTurns, lang, playPhalanxSound, playCritSound, breakCrackedWall, grantUltimateDefeatRewards]);

  // --- UNIFIED CLASS ULTIMATE DISPATCHER ---
  const triggerClassUltimate = useCallback(() => {
    switch (playerClass) {
      case 'Fighter':
        triggerSopoUltimate();
        break;
      case 'Rogue':
        triggerIrinkaUltimate();
        break;
      case 'Mage':
        triggerChristineUltimate();
        break;
      case 'Rene':
        triggerReneUltimate();
        break;
      case 'Sandro':
        triggerSandroUltimate();
        break;
      case 'Bebia':
      default:
        triggerBebiaUltimate();
        break;
    }
  }, [playerClass, triggerSopoUltimate, triggerIrinkaUltimate, triggerChristineUltimate, triggerReneUltimate, triggerSandroUltimate, triggerBebiaUltimate]);

  // --- RETRO BOSS ENTRANCE SOUND (>2s dramatic intro) ---
  const playBossIntroSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // 1. Phase 1: Rising Sub-Bass Summoning Drone (t = 0.0s to 0.9s)
      const droneOsc = ctx.createOscillator();
      const droneGain = ctx.createGain();
      droneOsc.type = 'sawtooth';
      droneOsc.frequency.setValueAtTime(45, ctx.currentTime);
      droneOsc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.85);

      droneGain.gain.setValueAtTime(0.16, ctx.currentTime);
      droneGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.85);
      droneGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.92);

      droneOsc.connect(droneGain);
      droneGain.connect(ctx.destination);
      droneOsc.start(ctx.currentTime);
      droneOsc.stop(ctx.currentTime + 0.92);

      // 2. Phase 2: Meteor Descent Whistle + Thunder Slam Crash at t = 0.85s
      const whistleOsc = ctx.createOscillator();
      const whistleGain = ctx.createGain();
      whistleOsc.type = 'sine';
      whistleOsc.frequency.setValueAtTime(550, ctx.currentTime + 0.3);
      whistleOsc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.85);
      whistleGain.gain.setValueAtTime(0.01, ctx.currentTime + 0.3);
      whistleGain.gain.linearRampToValueAtTime(0.20, ctx.currentTime + 0.85);
      whistleGain.gain.setValueAtTime(0.001, ctx.currentTime + 0.88);
      whistleOsc.connect(whistleGain);
      whistleGain.connect(ctx.destination);
      whistleOsc.start(ctx.currentTime + 0.3);
      whistleOsc.stop(ctx.currentTime + 0.88);

      // Thunder Impact Slam at t = 0.85s
      const bufferSize = ctx.sampleRate * 1.5;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, ctx.currentTime + 0.85);
      filter.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 2.4);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.38, ctx.currentTime + 0.85);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(ctx.currentTime + 0.85);
      noise.stop(ctx.currentTime + 2.5);

      // 3. Phase 3: Demon Roar Brass Fanfare at t = 1.7s (D minor stabs)
      const minorNotes = [
        { freq: 73.42, delay: 1.7, dur: 0.6 },  // D2
        { freq: 87.31, delay: 1.95, dur: 0.6 }, // F2
        { freq: 110.00, delay: 2.2, dur: 0.8 }, // A2
        { freq: 146.83, delay: 2.45, dur: 0.9 } // D3
      ];

      minorNotes.forEach(({ freq, delay, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

        gain.gain.setValueAtTime(0.20, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + dur);
      });

    } catch (e) {
      console.warn("Web Audio boss intro sound failed", e);
    }
  }, []);

  const triggerBossIntro = useCallback(() => {
    setIsBossIntro(true);
    setBossEntrancePhase('SUMMONING');
    playBossIntroSound();
    setLog(prev => [
      lang === 'en'
        ? "⚠️ WARNING: A dark rift opens! The Vault Warlord is materializing!"
        : "⚠️ ყურადღება: ბნელი პორტალი გაიხსნა! ვაულტის მბრძანებელი ჩნდება!",
      ...prev
    ]);

    bossPhaseTimersRef.current.forEach(t => clearTimeout(t));
    bossPhaseTimersRef.current = [];

    const t1 = setTimeout(() => {
      setBossEntrancePhase('METEOR_SLAM');
      setLog(prev => [
        lang === 'en'
          ? "💥 The Vault Warlord crashes down onto the dungeon floor!"
          : "💥 ვაულტის მბრძანებელი მიწაზე დაეცა და იატაკი შეაზანზარა!",
        ...prev
      ]);
    }, 850);

    const t2 = setTimeout(() => {
      setBossEntrancePhase('ROAR');
      setLog(prev => [
        lang === 'en'
          ? "👹 The Vault Warlord unleashes a thunderous battle roar!"
          : "👹 ვაულტის მბრძანებელი გამაყრუებლად ღრიალებს!",
        ...prev
      ]);
    }, 1700);

    const t3 = setTimeout(() => {
      setBossEntrancePhase('NONE');
      setIsBossIntro(false);
      setLog(prev => [
        lang === 'en'
          ? "⚔️ Boss battle engaged! Slay the Vault Warlord to escape!"
          : "⚔️ ბრძოლა დაიწყო! გაანადგურეთ ვაულტის მბრძანებელი!",
        ...prev
      ]);
    }, 2800);

    bossPhaseTimersRef.current = [t1, t2, t3];
  }, [lang, playBossIntroSound]);

  // --- AUTO COLLECT ALL GOLD ON BOARD ---
  const stopAutoCollect = useCallback(() => {
    if (autoCollectIntervalRef.current) {
      clearInterval(autoCollectIntervalRef.current);
      autoCollectIntervalRef.current = null;
    }
    setIsAutoCollecting(false);
    setIsAnimating(false);
  }, []);

  const triggerAutoCollectGold = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isAutoCollecting || isBossIntro) return;

    if (enemies.length > 0) {
      setLog(prev => [
        lang === 'en' 
          ? "⚠️ Clear all monsters in the room first before auto-collecting!" 
          : "⚠️ ჯერ გაანადგურეთ ყველა მონსტრი ოქროს შესაგროვებლად!", 
        ...prev
      ]);
      return;
    }

    // Scan for all collectible item tiles (Gold, Borjomi, Churchkhela, Khinkali, Saperavi, Ultimate Scrolls) and exit portal
    const itemTiles: Position[] = [];
    let exitTile: Position | null = null;
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const cell = grid[y] ? grid[y][x] : '';
        if (cell === 'G' || cell === 'B' || cell === 'C' || cell === 'K' || cell === 'V' || cell === 'U') {
          itemTiles.push({ x, y });
        } else if (cell === 'S') {
          exitTile = { x, y };
        }
      }
    }

    // Helper: BFS shortest path from start to target on grid avoiding walls and enemies
    const findShortestPathToTile = (
      currentGrid: string[][],
      start: Position,
      target: Position,
      currentEnemies: Enemy[]
    ): Position[] | null => {
      if (start.x === target.x && start.y === target.y) return [];
      
      const visited = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));
      const parent = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null as Position | null));
      const queue: Position[] = [start];
      visited[start.y][start.x] = true;

      const dirs = [
        { x: 0, y: -1 },
        { x: 0, y: 1 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: -1, y: -1 },
        { x: 1, y: -1 },
        { x: -1, y: 1 },
        { x: 1, y: 1 }
      ];

      let found = false;
      while (queue.length > 0) {
        const curr = queue.shift()!;
        if (curr.x === target.x && curr.y === target.y) {
          found = true;
          break;
        }

        for (const d of dirs) {
          const nx = curr.x + d.x;
          const ny = curr.y + d.y;

          if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && !visited[ny][nx]) {
            if (currentGrid[ny][nx] === '#' || currentGrid[ny][nx] === 'W' || currentGrid[ny][nx] === 'R') continue;
            // Prevent cutting through diagonal wall corners
            if (d.x !== 0 && d.y !== 0) {
              const w1 = currentGrid[curr.y][nx];
              const w2 = currentGrid[ny][curr.x];
              if ((w1 === '#' || w1 === 'W' || w1 === 'R') && (w2 === '#' || w2 === 'W' || w2 === 'R')) continue;
            }
            // Avoid tiles with enemies unless it's the target tile
            if (currentEnemies.some(e => e.x === nx && e.y === ny && (nx !== target.x || ny !== target.y))) {
              continue;
            }

            visited[ny][nx] = true;
            parent[ny][nx] = curr;
            queue.push({ x: nx, y: ny });
          }
        }
      }

      if (!found) return null;

      const path: Position[] = [];
      let curr: Position | null = target;
      while (curr && !(curr.x === start.x && curr.y === start.y)) {
        path.unshift(curr);
        curr = parent[curr.y][curr.x];
      }
      return path;
    };

    // Build the greedy TSP route to visit all reachable items
    let currPos = { x: playerPosition.x, y: playerPosition.y };
    let remainingItems = [...itemTiles];
    const fullStepPath: Position[] = [];

    while (remainingItems.length > 0) {
      let bestPath: Position[] | null = null;
      let bestIndex = -1;

      for (let i = 0; i < remainingItems.length; i++) {
        const path = findShortestPathToTile(grid, currPos, remainingItems[i], enemies);
        if (path !== null) {
          if (bestPath === null || path.length < bestPath.length) {
            bestPath = path;
            bestIndex = i;
          }
        }
      }

      if (bestPath === null || bestIndex === -1) {
        break; // No safe path to remaining items
      }

      fullStepPath.push(...bestPath);
      currPos = remainingItems[bestIndex];
      remainingItems.splice(bestIndex, 1);
    }

    // Now navigate from currPos to an adjacent tile next to exit stairs ('S')
    if (exitTile) {
      const isAlreadyAdjacent = Math.abs(currPos.x - exitTile.x) <= 1 && Math.abs(currPos.y - exitTile.y) <= 1 && !(currPos.x === exitTile.x && currPos.y === exitTile.y);
      if (!isAlreadyAdjacent) {
        const adjacentDeltas = [
          { x: 0, y: -1 },
          { x: 0, y: 1 },
          { x: -1, y: 0 },
          { x: 1, y: 0 },
          { x: -1, y: -1 },
          { x: 1, y: -1 },
          { x: -1, y: 1 },
          { x: 1, y: 1 }
        ];
        const candidateTiles: Position[] = [];
        for (const d of adjacentDeltas) {
          const ax = exitTile.x + d.x;
          const ay = exitTile.y + d.y;
          if (ax >= 0 && ax < GRID_SIZE && ay >= 0 && ay < GRID_SIZE && grid[ay][ax] !== '#' && grid[ay][ax] !== 'W' && grid[ay][ax] !== 'R') {
            candidateTiles.push({ x: ax, y: ay });
          }
        }

        let bestExitPath: Position[] | null = null;
        for (const cand of candidateTiles) {
          const path = findShortestPathToTile(grid, currPos, cand, enemies);
          if (path !== null) {
            if (bestExitPath === null || path.length < bestExitPath.length) {
              bestExitPath = path;
            }
          }
        }

        if (bestExitPath && bestExitPath.length > 0) {
          fullStepPath.push(...bestExitPath);
        }
      }
    }

    if (fullStepPath.length === 0) {
      setLog(prev => [t.noGoldToCollect, ...prev]);
      return;
    }

    setIsAutoCollecting(true);
    setIsAnimating(true);
    setLog(prev => [lang === 'en' ? '🏃 Auto-collecting items & moving to exit...' : '🏃 ნივთების შეგროვება და გასასვლელთან გადაადგილება...', ...prev]);

    let stepIdx = 0;
    const workingGrid = grid.map(row => [...row]);
    const workingGoldValues = { ...goldValues };
    let collectedCount = 0;
    let scoreGained = 0;

    autoCollectIntervalRef.current = setInterval(() => {
      if (stepIdx >= fullStepPath.length) {
        clearInterval(autoCollectIntervalRef.current);
        autoCollectIntervalRef.current = null;
        setIsAutoCollecting(false);
        setIsAnimating(false);
        setLog(prev => [t.autoCollectDone(collectedCount, scoreGained), ...prev]);
        return;
      }

      const nextPos = fullStepPath[stepIdx];

      // Check if an enemy has moved onto this tile
      if (enemies.some(e => e.x === nextPos.x && e.y === nextPos.y)) {
        clearInterval(autoCollectIntervalRef.current);
        autoCollectIntervalRef.current = null;
        setIsAutoCollecting(false);
        setIsAnimating(false);
        setLog(prev => [t.autoCollectInterrupted, ...prev]);
        return;
      }

      setPlayerPosition(nextPos);

      // Check if tile has gold
      if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'G') {
        const gKey = `${nextPos.x},${nextPos.y}`;
        const gVal = workingGoldValues[gKey] || (10 + currentLevel * 2);
        delete workingGoldValues[gKey];
        workingGrid[nextPos.y][nextPos.x] = '.';

        collectedCount++;
        scoreGained += gVal;

        setGoldCollected(prev => prev + 1);
        setScore(prev => prev + gVal);
        setGoldValues({ ...workingGoldValues });
        setGrid(workingGrid.map(row => [...row]));

        playCoinSound();
      } else if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'B') {
        workingGrid[nextPos.y][nextPos.x] = '.';
        collectedCount++;
        scoreGained += 15;
        setPlayerStats(prev => ({ ...prev, hp: prev.maxHp }));
        setScore(prev => prev + 15);
        setGrid(workingGrid.map(row => [...row]));
        playBorjomiSound();
        setLog(prev => [t.borjomiDrankLog(playerStats.maxHp), ...prev]);
      } else if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'C') {
        workingGrid[nextPos.y][nextPos.x] = '.';
        collectedCount++;
        scoreGained += 15;
        setShieldTurns(prev => prev + 15);
        setScore(prev => prev + 15);
        setGrid(workingGrid.map(row => [...row]));
        playShieldSound();
        setLog(prev => [t.churchkhelaEatenLog(15), ...prev]);
      } else if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'K') {
        workingGrid[nextPos.y][nextPos.x] = '.';
        collectedCount++;
        scoreGained += 15;
        setKhinkaliTurns(prev => prev + 10);
        setScore(prev => prev + 15);
        setGrid(workingGrid.map(row => [...row]));
        playKhinkaliSound();
        setLog(prev => [t.khinkaliEatenLog(10), ...prev]);
      } else if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'V') {
        workingGrid[nextPos.y][nextPos.x] = '.';
        collectedCount++;
        scoreGained += 20;
        setSaperaviTurns(prev => prev + 8);
        setScore(prev => prev + 20);
        setGrid(workingGrid.map(row => [...row]));
        playSaperaviSound();
        setLog(prev => [t.saperaviDrankLog(8), ...prev]);
      } else if (workingGrid[nextPos.y] && workingGrid[nextPos.y][nextPos.x] === 'U') {
        workingGrid[nextPos.y][nextPos.x] = '.';
        collectedCount++;
        scoreGained += 25;
        setUltimateCharges(prev => prev + 1);
        setScore(prev => prev + 25);
        setGrid(workingGrid.map(row => [...row]));
        playUltimatePickupSound();
        setLog(prev => [
          lang === 'en'
            ? '✨ Acquired an Ultimate Charge Scroll (+1)!'
            : '✨ აიღეთ ულტიმატუმის გრაგნილი (+1)!',
          ...prev
        ]);
      }

      stepIdx++;
    }, 70);
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isAutoCollecting, isBossIntro, grid, playerPosition, enemies, goldValues, currentLevel, t, lang, playCoinSound, playBorjomiSound, playShieldSound, playKhinkaliSound, playSaperaviSound, playUltimatePickupSound, playerStats.maxHp]);

  // --- BFS PATHFINDING VALIDATION ---
  const hasValidPath = useCallback((testGrid: string[][], startX: number, startY: number, targetX: number, targetY: number) => {
    const visited = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(false));
    const queue: Position[] = [{ x: startX, y: startY }];
    visited[startY][startX] = true;

    const dirs = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 }
    ];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.x === targetX && curr.y === targetY) return true;

      for (const d of dirs) {
        const nx = curr.x + d.x;
        const ny = curr.y + d.y;

        if (
          nx >= 0 && nx < GRID_SIZE &&
          ny >= 0 && ny < GRID_SIZE &&
          !visited[ny][nx] &&
          testGrid[ny][nx] !== '#' &&
          testGrid[ny][nx] !== 'W'
        ) {
          visited[ny][nx] = true;
          queue.push({ x: nx, y: ny });
        }
      }
    }

    return false;
  }, []);

  // --- PROCEDURAL LEVEL GENERATION ---
  const generateLevel = useCallback((level: number, pClass: CharacterClass) => {
    let newGrid: string[][] = [];
    let exitX = GRID_SIZE - 2;
    let exitY = GRID_SIZE - 2;
    let validLayout = false;
    let layoutAttempts = 0;

    while (!validLayout && layoutAttempts < 200) {
      layoutAttempts++;
      newGrid = Array(GRID_SIZE).fill(null).map((_, y) =>
        Array(GRID_SIZE).fill(null).map((_, x) =>
          x === 0 || x === GRID_SIZE - 1 || y === 0 || y === GRID_SIZE - 1 ? '#' : '.'
        )
      );

      for (let i = 0; i < 28; i++) {
        const rx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        const ry = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        if (rx !== 1 || ry !== 1) {
          newGrid[ry][rx] = '#';
        }
      }

      let attempts = 0;
      do {
        exitX = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        exitY = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        attempts++;
      } while (
        (newGrid[exitY][exitX] !== '.' || (Math.abs(exitX - 1) + Math.abs(exitY - 1) < 6)) &&
        attempts < 100
      );
      newGrid[exitY][exitX] = 'S';

      if (hasValidPath(newGrid, 1, 1, exitX, exitY)) {
        validLayout = true;
      }
    }

    const newEnemies: Enemy[] = [];
    const newGoldValues: Record<string, number> = {};

    // 🌀 SECRET RIFT PORTAL (Exactly 1 Secret Portal per Game Run, on Floor 1, 2, 3, or 4)
    if (level === secretRoomFloorRef.current && !isSecretRoom) {
      let rx = 0, ry = 0;
      let rAttempts = 0;
      do {
        rx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        ry = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        rAttempts++;
      } while (
        (newGrid[ry][rx] !== '.' ||
          (rx === 1 && ry === 1) ||
          (rx === exitX && ry === exitY) ||
          Math.abs(rx - 1) + Math.abs(ry - 1) < 4 ||
          !hasValidPath(newGrid, 1, 1, rx, ry)) &&
        rAttempts < 100
      );
      if (newGrid[ry][rx] === '.') {
        newGrid[ry][rx] = 'R';
      }
    }

    if (level === TOTAL_LEVELS) {
      // Spawn Level 5 Boss (Vault Warlord)
      let bx = GRID_SIZE - 2;
      let by = GRID_SIZE - 2;
      let bAttempts = 0;
      do {
        bx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        by = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        bAttempts++;
      } while (
        (newGrid[by][bx] !== '.' ||
          (bx === 1 && by === 1) ||
          (bx === exitX && by === exitY) ||
          Math.abs(bx - 1) + Math.abs(by - 1) < 6 ||
          !hasValidPath(newGrid, 1, 1, bx, by)) &&
        bAttempts < 100
      );

      newEnemies.push({
        id: 'boss-5',
        x: bx,
        y: by,
        hp: 180,
        maxHp: 180,
        atk: 18,
        isBoss: true,
      });

      // Spawn 2 Elite Guards
      for (let i = 0; i < 2; i++) {
        let ex, ey;
        let eAttempts = 0;
        do {
          ex = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
          ey = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
          eAttempts++;
        } while (
          (newGrid[ey][ex] !== '.' ||
            (ex === 1 && ey === 1) ||
            (ex === exitX && ey === exitY) ||
            (ex === bx && ey === by) ||
            !hasValidPath(newGrid, 1, 1, ex, ey)) &&
          eAttempts < 100
        );

        newEnemies.push({
          id: `${level}-guard-${i}`,
          x: ex,
          y: ey,
          hp: 35,
          maxHp: 35,
          atk: 10,
          isBoss: false,
        });
      }
    } else {
      // Standard enemies for levels 1-4
      const enemyCount = 3 + level;
      for (let i = 0; i < enemyCount; i++) {
        let ex, ey;
        let eAttempts = 0;
        do {
          ex = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
          ey = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
          eAttempts++;
        } while (
          (newGrid[ey][ex] !== '.' ||
            (ex === 1 && ey === 1) ||
            (ex === exitX && ey === exitY) ||
            !hasValidPath(newGrid, 1, 1, ex, ey)) &&
          eAttempts < 100
        );

        const baseHp = 20 + level * 8;
        const hpVariance = Math.floor(Math.random() * (level * 4 + 7)) - Math.floor(level * 2);
        const randomizedHp = Math.max(12, baseHp + hpVariance);

        const baseAtk = 6 + level * 2;
        const atkVariance = Math.floor(Math.random() * 5) - 2;
        const randomizedAtk = Math.max(3, baseAtk + atkVariance);

        newEnemies.push({
          id: `${level}-${i}`,
          x: ex,
          y: ey,
          hp: randomizedHp,
          maxHp: randomizedHp,
          atk: randomizedAtk,
          isBoss: false,
        });
      }
    }

    // Spawn gold pieces
    const goldCount = 4 + level;
    for (let i = 0; i < goldCount; i++) {
      let gx, gy;
      let gAttempts = 0;
      do {
        gx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        gy = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        gAttempts++;
      } while (
        (newGrid[gy][gx] !== '.' ||
          (gx === 1 && gy === 1) ||
          (gx === exitX && gy === exitY) ||
          !hasValidPath(newGrid, 1, 1, gx, gy)) &&
        gAttempts < 100
      );
      if (newGrid[gy][gx] === '.') {
        newGrid[gy][gx] = 'G';
        newGoldValues[`${gx},${gy}`] = Math.floor(Math.random() * 16) + (8 + level * 2);
      }
    }

    // Spawn Borjomi Mineral Water (🍾)
    const borjomiCount = level >= 4 ? 2 : 1;
    for (let i = 0; i < borjomiCount; i++) {
      let bx, by;
      let bAttempts = 0;
      do {
        bx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        by = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        bAttempts++;
      } while (
        (newGrid[by][bx] !== '.' ||
          (bx === 1 && by === 1) ||
          (bx === exitX && by === exitY) ||
          !hasValidPath(newGrid, 1, 1, bx, by)) &&
        bAttempts < 100
      );
      if (newGrid[by][bx] === '.') {
        newGrid[by][bx] = 'B';
      }
    }

    // Spawn Churchkhela (🍇)
    const churchkhelaCount = level >= 3 ? 2 : 1;
    for (let i = 0; i < churchkhelaCount; i++) {
      let cx, cy;
      let cAttempts = 0;
      do {
        cx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        cy = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        cAttempts++;
      } while (
        (newGrid[cy][cx] !== '.' ||
          (cx === 1 && cy === 1) ||
          (cx === exitX && cy === exitY) ||
          !hasValidPath(newGrid, 1, 1, cx, cy)) &&
        cAttempts < 100
      );
      if (newGrid[cy][cx] === '.') {
        newGrid[cy][cx] = 'C';
      }
    }

    // Spawn Khinkali Feast (🥟)
    const khinkaliCount = level >= 3 ? 2 : 1;
    for (let i = 0; i < khinkaliCount; i++) {
      let kx, ky;
      let kAttempts = 0;
      do {
        kx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        ky = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        kAttempts++;
      } while (
        (newGrid[ky][kx] !== '.' ||
          (kx === 1 && ky === 1) ||
          (kx === exitX && ky === exitY) ||
          !hasValidPath(newGrid, 1, 1, kx, ky)) &&
        kAttempts < 100
      );
      if (newGrid[ky][kx] === '.') {
        newGrid[ky][kx] = 'K';
      }
    }

    // Spawn Qvevri Saperavi (🍷)
    const saperaviCount = level === TOTAL_LEVELS ? 2 : 1;
    for (let i = 0; i < saperaviCount; i++) {
      let vx, vy;
      let vAttempts = 0;
      do {
        vx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        vy = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        vAttempts++;
      } while (
        (newGrid[vy][vx] !== '.' ||
          (vx === 1 && vy === 1) ||
          (vx === exitX && vy === exitY) ||
          !hasValidPath(newGrid, 1, 1, vx, vy)) &&
        vAttempts < 100
      );
      if (newGrid[vy][vx] === '.') {
        newGrid[vy][vx] = 'V';
      }
    }

    // Spawn Ultimate Power-Up Scroll / Ring (U) (Guaranteed 1-2 per floor, not covered by enemies)
    const ultimateCount = Math.random() < 0.5 ? 2 : 1;
    for (let i = 0; i < ultimateCount; i++) {
      let ux, uy;
      let uAttempts = 0;
      do {
        ux = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        uy = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        uAttempts++;
      } while (
        (newGrid[uy][ux] !== '.' ||
          (ux === 1 && uy === 1) ||
          (ux === exitX && uy === exitY) ||
          newEnemies.some(e => e.x === ux && e.y === uy) ||
          !hasValidPath(newGrid, 1, 1, ux, uy)) &&
        uAttempts < 100
      );
      if (newGrid[uy][ux] === '.') {
        newGrid[uy][ux] = 'U';
      }
    }

    setGrid(newGrid);
    setEnemies(newEnemies);
    setGoldValues(newGoldValues);
    setPlayerPosition({ x: 1, y: 1 });
    setSecretsRevealed(false);

    if (level === TOTAL_LEVELS) {
      triggerBossIntro();
    }
  }, [hasValidPath, triggerBossIntro]);

  // --- START GAME ---
  const startGame = (selectedClass: CharacterClass, startingLevel: number = 1) => {
    hasRecordedRunRef.current = false;
    setLastRunSummary(null);
    if (bossIntroTimerRef.current) {
      clearTimeout(bossIntroTimerRef.current);
      bossIntroTimerRef.current = null;
    }
    bossPhaseTimersRef.current.forEach(t => clearTimeout(t));
    bossPhaseTimersRef.current = [];
    setBossEntrancePhase('NONE');
    setIsBossIntro(false);
    setUltimateCharges(1);
    setIsSecretRoom(false);
    savedFloorStateRef.current = null;
    if (startingLevel === TOTAL_LEVELS) {
      secretRoomFloorRef.current = TOTAL_LEVELS;
    } else {
      secretRoomFloorRef.current = Math.floor(Math.random() * 4) + 1; // Floor 1, 2, 3, or 4
    }
    setPlayerClass(selectedClass);
    setPlayerStats({ class: selectedClass, ...CLASS_PRESETS[selectedClass] });
    setShieldTurns(0);
    setKhinkaliTurns(0);
    setSaperaviTurns(0);
    setArcaneTurns(0);
    setEvasionTurns(0);
    setPhalanxTurns(0);
    setSecretsRevealed(false);
    setActiveClassOverlay('NONE');
    setCurrentLevel(startingLevel);
    setGoldCollected(0);
    setMonstersKilled(0);
    setScore(0);
    setLog([startingLevel === TOTAL_LEVELS ? TRANSLATIONS[lang].bossSpawnLog : TRANSLATIONS[lang].enterLog]);
    setGameState('PLAYING');
    generateLevel(startingLevel, selectedClass);
  };

  // --- BUFF TURN DECAY HELPER ---
  const tickBuffs = useCallback((skip?: { shield?: boolean; khinkali?: boolean; saperavi?: boolean }) => {
    if (!skip?.shield && shieldTurns > 0) {
      setShieldTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.shieldExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
    if (!skip?.khinkali && khinkaliTurns > 0) {
      setKhinkaliTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.khinkaliExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
    if (!skip?.saperavi && saperaviTurns > 0) {
      setSaperaviTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.saperaviExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
    if (arcaneTurns > 0) {
      setArcaneTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.arcaneExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
    if (evasionTurns > 0) {
      setEvasionTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.evasionExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
    if (phalanxTurns > 0) {
      setPhalanxTurns(prev => {
        if (prev === 1) {
          setLog(l => [t.phalanxExpiredLog, ...l]);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }
  }, [shieldTurns, khinkaliTurns, saperaviTurns, arcaneTurns, evasionTurns, phalanxTurns, t]);

  // --- ENEMY AI TURN ---
  const processEnemyTurns = useCallback((pX: number, pY: number, currentEnemiesList: Enemy[]) => {
    let currentHp = playerStats.hp;
    const nextLogs: string[] = [];
    const currentT = TRANSLATIONS[lang];
    const effectiveDef = Math.max(
      0,
      playerStats.def + (shieldTurns > 0 ? 8 : 0) + (phalanxTurns > 0 ? 10 : 0) - (saperaviTurns > 0 ? 2 : 0)
    );

    const updatedEnemies = currentEnemiesList.map(enemy => {
      // Blinded / Stunned enemies cannot move or attack
      if (enemy.stunTurns && enemy.stunTurns > 0) {
        return { ...enemy, stunTurns: enemy.stunTurns - 1 };
      }

      const dx = pX - enemy.x;
      const dy = pY - enemy.y;
      const isAdjacent = Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx !== 0 || dy !== 0);

      // 1. Melee attack if adjacent (either cardinally or diagonally)
      if (isAdjacent) {
        if (evasionTurns > 0) {
          playDodgeSound();
          nextLogs.push(currentT.foxEvadeLog);
          return enemy;
        }
        const dmg = Math.max(1, enemy.atk - effectiveDef);
        currentHp = Math.max(0, currentHp - dmg);
        nextLogs.push(enemy.isBoss ? currentT.bossStrikeLog(dmg) : currentT.ambushLog(dmg));
        return enemy;
      }

      // 2. Chase player if within range (Chebyshev distance <= 5, or 8 for Boss)
      const chebyshevDist = Math.max(Math.abs(dx), Math.abs(dy));
      const maxDetectRange = enemy.isBoss ? 8 : 5;
      if (chebyshevDist <= maxDetectRange) {
        const moveX = dx !== 0 ? Math.sign(dx) : 0;
        const moveY = dy !== 0 ? Math.sign(dy) : 0;
        
        // Try the direct diagonal step first
        const nextX = enemy.x + moveX;
        const nextY = enemy.y + moveY;

        const occupied = currentEnemiesList.some(e => e.id !== enemy.id && e.x === nextX && e.y === nextY);

        if (grid[nextY] && grid[nextY][nextX] !== '#' && grid[nextY][nextX] !== 'W' && !(nextX === pX && nextY === pY) && !occupied) {
          return { ...enemy, x: nextX, y: nextY };
        } else {
          // If the diagonal move is blocked, try cardinal movements as alternative steps (X first, then Y)
          const altX = enemy.x + moveX;
          const altY = enemy.y;
          const altOccupied1 = currentEnemiesList.some(e => e.id !== enemy.id && e.x === altX && e.y === altY);
          if (grid[altY] && grid[altY][altX] !== '#' && grid[altY][altX] !== 'W' && !(altX === pX && altY === pY) && !altOccupied1) {
            return { ...enemy, x: altX, y: altY };
          }

          const altX2 = enemy.x;
          const altY2 = enemy.y + moveY;
          const altOccupied2 = currentEnemiesList.some(e => e.id !== enemy.id && e.x === altX2 && e.y === altY2);
          if (grid[altY2] && grid[altY2][altX2] !== '#' && grid[altY2][altX2] !== 'W' && !(altX2 === pX && altY2 === pY) && !altOccupied2) {
            return { ...enemy, x: altX2, y: altY2 };
          }
        }
      }

      // 3. Roam randomly if out of range or blocked
      const possibleDirs = [
        { x: 0, y: -1 },
        { x: 0, y: 1 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 0 }
      ];

      const shuffled = [...possibleDirs].sort(() => Math.random() - 0.5);

      for (const d of shuffled) {
        if (d.x === 0 && d.y === 0) break;

        const roamX = enemy.x + d.x;
        const roamY = enemy.y + d.y;

        const occupied = currentEnemiesList.some(e => e.id !== enemy.id && e.x === roamX && e.y === roamY);

        if (
          grid[roamY] &&
          grid[roamY][roamX] !== '#' &&
          grid[roamY][roamX] !== 'W' &&
          !(roamX === pX && roamY === pY) &&
          !occupied
        ) {
          return { ...enemy, x: roamX, y: roamY };
        }
      }

      return enemy;
    });

    if (currentHp <= 0) {
      setGameState('DEFEAT');
    }

    setEnemies(updatedEnemies);
    setPlayerStats(prev => ({ ...prev, hp: currentHp }));
    if (nextLogs.length > 0) {
      setLog(prev => [...nextLogs, ...prev]);
    }
  }, [playerStats.hp, playerStats.def, shieldTurns, phalanxTurns, saperaviTurns, evasionTurns, grid, lang, playDodgeSound]);

  // --- COMBAT RESOLUTION (Melee Collision) ---
  const resolveCombat = (index: number) => {
    const updatedEnemies = enemies.map(e => ({ ...e }));
    const target = updatedEnemies[index];

    const effectiveAtk = playerStats.class === 'Bebia'
      ? 999
      : playerStats.atk + (khinkaliTurns > 0 ? 8 : 0) + (arcaneTurns > 0 ? 10 : 0);
    let playerDamage = Math.max(1, effectiveAtk - Math.floor(Math.random() * 4));
    const isFoxCrit = evasionTurns > 0;
    const isSupraCrit = !isFoxCrit && saperaviTurns > 0 && Math.random() < 0.65;
    if (isFoxCrit || isSupraCrit) {
      playerDamage *= 2;
      playCritSound();
    }
    target.hp -= playerDamage;
    let nextLog = [target.isBoss ? t.bossHitLog(playerDamage) : t.hitLog(playerDamage)];
    if (isFoxCrit) {
      nextLog.unshift(t.foxCritLog(playerDamage));
    } else if (isSupraCrit) {
      nextLog.unshift(t.supraCritLog(playerDamage));
    }

    if (target.hp <= 0) {
      if (target.isBoss) {
        nextLog.unshift(t.bossDefeatedLog);
        setScore(prev => prev + 100);

        // Spawn 4 high-value gold drops in surrounding adjacent floor tiles
        const adjacentDeltas = [
          [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]
        ];
        const lootTiles: [number, number][] = [];
        for (const [dx, dy] of adjacentDeltas) {
          const lx = target.x + dx;
          const ly = target.y + dy;
          if (grid[ly] && grid[ly][lx] === '.') {
            lootTiles.push([lx, ly]);
            if (lootTiles.length >= 4) break;
          }
        }
        if (lootTiles.length > 0) {
          setGrid(prevGrid => prevGrid.map((row, y) =>
            row.map((cell, x) => (lootTiles.some(([lx, ly]) => lx === x && ly === y) ? 'G' : cell))
          ));
          setGoldValues(prev => {
            const added: Record<string, number> = {};
            lootTiles.forEach(([lx, ly]) => {
              added[`${lx},${ly}`] = Math.floor(Math.random() * 20) + 25;
            });
            return { ...prev, ...added };
          });
        }
      } else {
        nextLog.unshift(t.enemyDefeatedLog);
        setScore(prev => prev + 20);
      }

      updatedEnemies.splice(index, 1);
      setMonstersKilled(prev => prev + 1);

      // 15% chance for defeated monsters to drop an Ultimate Charge / Ring (U)
      const dropsUltimate = !target.isBoss && Math.random() < 0.15;

      if (dropsUltimate) {
        setGrid(prevGrid => prevGrid.map((row, y) =>
          row.map((cell, x) => (x === target.x && y === target.y ? 'U' : cell))
        ));
        nextLog.unshift(
          lang === 'en'
            ? (playerStats.class === 'Fighter' ? '💍 The enemy dropped a Proposal Ring!' : '⚡ The enemy dropped an Ultimate Charge!')
            : (playerStats.class === 'Fighter' ? '💍 მტერმა ნიშნობის ბეჭედი დააგდო!' : '⚡ მტერმა ულტიმატუმის დამუხტვა დააგდო!')
        );
      } else if (playerStats.class === 'Bebia' && !target.isBoss) {
        // Bebia turns monsters to gold!
        setGrid(prevGrid => prevGrid.map((row, y) =>
          row.map((cell, x) => (x === target.x && y === target.y ? 'G' : cell))
        ));
        setGoldValues(prev => ({
          ...prev,
          [`${target.x},${target.y}`]: Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
        }));
      }
    } else {
      if (target.stunTurns && target.stunTurns > 0) {
        target.stunTurns = target.stunTurns - 1;
        nextLog.unshift(t.enemyStunnedSkipLog);
      } else if (evasionTurns > 0) {
        playDodgeSound();
        nextLog.unshift(t.foxEvadeLog);
      } else {
        const effectiveDef = Math.max(
          0,
          playerStats.def + (shieldTurns > 0 ? 8 : 0) + (phalanxTurns > 0 ? 10 : 0) - (saperaviTurns > 0 ? 2 : 0)
        );
        const enemyDamage = Math.max(1, target.atk - effectiveDef);
        const newHp = Math.max(0, playerStats.hp - enemyDamage);
        playerStats.hp = newHp;
        nextLog.unshift(target.isBoss ? t.bossStrikeLog(enemyDamage) : t.enemyStrikeLog(enemyDamage));

        if (newHp <= 0) {
          setGameState('DEFEAT');
        }
      }
    }

    tickBuffs();
    setEnemies(updatedEnemies);
    setPlayerStats({ ...playerStats });
    setLog(prev => [...nextLog, ...prev]);
  };

  // --- TURN ENGINE & MOVEMENT ---
  const [isAnimatingStateDummy, setIsAnimatingStateDummy] = useState<boolean>(false); // dummy to help avoid replace mismatches
  const handleMove = (dx: number, dy: number) => {
    if (isAutoCollecting) {
      stopAutoCollect();
    }
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isBossIntro) return;

    const newX = playerPosition.x + dx;
    const newY = playerPosition.y + dy;

    if (grid[newY] && grid[newY][newX] === '#') return;

    if (grid[newY] && grid[newY][newX] === 'R') {
      enterSecretRoom(newX, newY);
      return;
    }

    if (grid[newY] && grid[newY][newX] === 'W') {
      breakCrackedWall(newX, newY);
      tickBuffs();
      processEnemyTurns(playerPosition.x, playerPosition.y, enemies);
      return;
    }

    const enemyIndex = enemies.findIndex(e => e.x === newX && e.y === newY);
    if (enemyIndex !== -1) {
      resolveCombat(enemyIndex);
      return;
    }

    let nextGrid = grid;
    let pickedUpShield = false;
    let pickedUpKhinkali = false;
    let grantBonusTurn = false;
    if (grid[newY] && grid[newY][newX] === 'G') {
      const gKey = `${newX},${newY}`;
      const gVal = goldValues[gKey] || (10 + currentLevel * 2);
      setGoldCollected(prev => prev + 1);
      setScore(prev => prev + gVal);
      setLog(prev => [t.goldCollectedLog(gVal), ...prev]);
      playCoinSound();
      setGoldValues(prev => {
        const copy = { ...prev };
        delete copy[gKey];
        return copy;
      });
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    } else if (grid[newY] && grid[newY][newX] === 'B') {
      setPlayerStats(prev => ({ ...prev, hp: prev.maxHp }));
      setScore(prev => prev + 15);
      setLog(prev => [t.borjomiDrankLog(playerStats.maxHp), ...prev]);
      playBorjomiSound();
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    } else if (grid[newY] && grid[newY][newX] === 'C') {
      pickedUpShield = true;
      setShieldTurns(prev => prev + 15);
      setScore(prev => prev + 15);
      setLog(prev => [t.churchkhelaEatenLog(15), ...prev]);
      playShieldSound();
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    } else if (grid[newY] && grid[newY][newX] === 'K') {
      pickedUpKhinkali = true;
      setKhinkaliTurns(prev => prev + 10);
      setScore(prev => prev + 15);
      setLog(prev => [t.khinkaliEatenLog(10), ...prev]);
      playKhinkaliSound();
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    } else if (grid[newY] && grid[newY][newX] === 'V') {
      grantBonusTurn = true;
      setSaperaviTurns(prev => prev + 8);
      setScore(prev => prev + 20);
      setLog(prev => [t.saperaviDrankLog(8), ...prev]);
      playSaperaviSound();
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    } else if (grid[newY] && grid[newY][newX] === 'U') {
      setUltimateCharges(prev => prev + 1);
      setScore(prev => prev + 25);
      setLog(prev => [
        lang === 'en'
          ? `✨ Picked up an Ultimate Charge Scroll (+1)! (Charges: ${ultimateCharges + 1})`
          : `✨ აიღეთ ულტიმატუმის გრაგნილი (+1)! (სულ: ${ultimateCharges + 1})`,
        ...prev
      ]);
      playUltimatePickupSound();
      nextGrid = grid.map((row, y) =>
        row.map((cell, x) => (x === newX && y === newY ? '.' : cell))
      );
      setGrid(nextGrid);
    }

    if (grantBonusTurn) {
      // Qvevri Saperavi grants an instant bonus turn — enemies don't move or attack!
      setPlayerPosition({ x: newX, y: newY });
      return;
    }

    tickBuffs({ shield: pickedUpShield, khinkali: pickedUpKhinkali });

    if (nextGrid[newY] && nextGrid[newY][newX] === 'S') {
      if (isSecretRoom) {
        returnFromSecretRoom();
        return;
      }
      const isBossAlive = enemies.some(e => e.isBoss);
      if (currentLevel === TOTAL_LEVELS && isBossAlive) {
        setLog(prev => [t.bossExitSealedLog, ...prev]);
        return;
      }
      if (currentLevel === TOTAL_LEVELS) {
        setGameState('VICTORY');
      } else {
        const nextLevel = currentLevel + 1;
        setCurrentLevel(nextLevel);
        setLog(prev => [t.descendLog(nextLevel), ...prev]);
        generateLevel(nextLevel, playerClass);
      }
      return;
    }

    setPlayerPosition({ x: newX, y: newY });
    processEnemyTurns(newX, newY, enemies);
  };

  // --- RANGED COMBAT RESOLUTION ---
  const handleRangedAttack = useCallback((targetEnemy: Enemy) => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isBossIntro) return;

    if (!hasLineOfSight(playerPosition.x, playerPosition.y, targetEnemy.x, targetEnemy.y, grid)) {
      setLog(prev => [t.losBlockedLog, ...prev]);
      return;
    }

    const enemyIndex = enemies.findIndex(e => e.id === targetEnemy.id);
    if (enemyIndex === -1) return;

    const path = getBresenhamPath(playerPosition.x, playerPosition.y, targetEnemy.x, targetEnemy.y);
    if (path.length === 0) return;

    const isKhinkaliBoosted = khinkaliTurns > 0;
    const isSaperaviBoosted = saperaviTurns > 0;
    const isArcaneBoosted = arcaneTurns > 0;
    const isFoxCritBoosted = evasionTurns > 0;
    tickBuffs();

    setIsAnimating(true);
    playLaserSound();

    const isBebia = playerStats.class === 'Bebia';
    if (isBebia) {
      playBebiaVoice();
    }
    const speed = isBebia ? 150 : 60; // Slower speed for Bebia's kachapuri

    const color = playerStats.class === 'Mage'
      ? '#00e5ff'
      : playerStats.class === 'Rogue'
      ? '#00e676'
      : playerStats.class === 'Rene'
      ? '#e040fb'
      : playerStats.class === 'Sandro'
      ? '#ffeb3b'
      : playerStats.class === 'Bebia'
      ? '#ffd700'
      : '#ff1744';

    setProjectileColor(color);

    const applyEnemyDefeatRewards = (defeated: Enemy, idx: number, list: Enemy[], logs: string[]) => {
      if (defeated.isBoss) {
        logs.unshift(t.bossDefeatedLog);
        setScore(prev => prev + 100);

        const adjacentDeltas = [
          [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]
        ];
        const lootTiles: [number, number][] = [];
        for (const [dx, dy] of adjacentDeltas) {
          const lx = defeated.x + dx;
          const ly = defeated.y + dy;
          if (grid[ly] && grid[ly][lx] === '.') {
            lootTiles.push([lx, ly]);
            if (lootTiles.length >= 4) break;
          }
        }
        if (lootTiles.length > 0) {
          setGrid(prevGrid => prevGrid.map((row, y) =>
            row.map((cell, x) => (lootTiles.some(([lx, ly]) => lx === x && ly === y) ? 'G' : cell))
          ));
          setGoldValues(prev => {
            const added: Record<string, number> = {};
            lootTiles.forEach(([lx, ly]) => {
              added[`${lx},${ly}`] = Math.floor(Math.random() * 20) + 25;
            });
            return { ...prev, ...added };
          });
        }
      } else {
        logs.unshift(t.enemyDefeatedLog);
        setScore(prev => prev + 20);
      }

      list.splice(idx, 1);
      setMonstersKilled(prev => prev + 1);

      // 15% chance for defeated monsters to drop an Ultimate Charge / Ring (U)
      const dropsUltimate = !defeated.isBoss && Math.random() < 0.15;

      if (dropsUltimate) {
        setGrid(prevGrid => prevGrid.map((row, y) =>
          row.map((cell, x) => (x === defeated.x && y === defeated.y ? 'U' : cell))
        ));
        logs.unshift(
          lang === 'en'
            ? (playerStats.class === 'Fighter' ? '💍 The enemy dropped a Proposal Ring!' : '⚡ The enemy dropped an Ultimate Charge!')
            : (playerStats.class === 'Fighter' ? '💍 მტერმა ნიშნობის ბეჭედი დააგდო!' : '⚡ მტერმა ულტიმატუმის დამუხტვა დააგდო!')
        );
      } else if (playerStats.class === 'Bebia' && !defeated.isBoss) {
        // Bebia turns monsters to gold!
        setGrid(prevGrid => prevGrid.map((row, y) =>
          row.map((cell, x) => (x === defeated.x && y === defeated.y ? 'G' : cell))
        ));
        setGoldValues(prev => ({
          ...prev,
          [`${defeated.x},${defeated.y}`]: Math.floor(Math.random() * 16) + (10 + currentLevel * 2)
        }));
      }
    };

    let step = 0;
    const animate = () => {
      if (step < path.length) {
        setProjectilePath([path[step]]);
        step++;
        setTimeout(animate, speed);
      } else {
        setProjectilePath([]);
        setExplosionPositions([{ x: targetEnemy.x, y: targetEnemy.y }]);

        setTimeout(() => {
          setExplosionPositions([]);

          const latestEnemiesList = enemies.map(e => ({ ...e }));
          const currEnemyIndex = latestEnemiesList.findIndex(e => e.id === targetEnemy.id);
          if (currEnemyIndex !== -1) {
            const target = latestEnemiesList[currEnemyIndex];

            const damageModifier = playerStats.class === 'Fighter'
              ? 0.8
              : playerStats.class === 'Rogue'
              ? 0.9
              : playerStats.class === 'Rene'
              ? 1.0
              : playerStats.class === 'Sandro'
              ? 0.85
              : 1.0;
            const baseDamage = playerStats.class === 'Bebia'
              ? 999
              : playerStats.atk + (isKhinkaliBoosted ? 8 : 0) + (isArcaneBoosted ? 10 : 0);
            let playerDamage = Math.max(1, Math.floor(baseDamage * damageModifier) - Math.floor(Math.random() * 4));
            const isCrit1 = isFoxCritBoosted || (isSaperaviBoosted && Math.random() < 0.65);
            if (isCrit1) {
              playerDamage *= 2;
              playCritSound();
            }
            target.hp -= playerDamage;
            const currentWeaponName = getWeaponName(playerStats.class, lang);
            let nextLog = [t.fireWeaponLog(currentWeaponName, playerDamage)];
            if (isCrit1) {
              nextLog.unshift(isFoxCritBoosted ? t.foxCritLog(playerDamage) : t.supraCritLog(playerDamage));
            }

            const firstTargetSurvived = target.hp > 0;
            if (!firstTargetSurvived) {
              applyEnemyDefeatRewards(target, currEnemyIndex, latestEnemiesList, nextLog);
            }

            // Khinkali Feast Double-Shot: fire a rapid 2nd shot at same target (if alive) or nearest visible enemy!
            if (isKhinkaliBoosted && latestEnemiesList.length > 0) {
              let secondIdx = firstTargetSurvived
                ? latestEnemiesList.findIndex(e => e.id === targetEnemy.id)
                : -1;

              if (secondIdx === -1) {
                let minDist = Infinity;
                latestEnemiesList.forEach((e, idx) => {
                  if (hasLineOfSight(playerPosition.x, playerPosition.y, e.x, e.y, grid)) {
                    const dist = Math.hypot(e.x - playerPosition.x, e.y - playerPosition.y);
                    if (dist < minDist) {
                      minDist = dist;
                      secondIdx = idx;
                    }
                  }
                });
              }

              if (secondIdx !== -1) {
                const secondTarget = latestEnemiesList[secondIdx];
                setEnemies([...latestEnemiesList]);
                setLog(prev => [...nextLog, ...prev]);

                setTimeout(() => {
                  playLaserSound();
                  setExplosionPositions([{ x: secondTarget.x, y: secondTarget.y }]);

                  setTimeout(() => {
                    setExplosionPositions([]);
                    let secondDmg = Math.max(1, Math.floor(baseDamage * damageModifier * 0.85) - Math.floor(Math.random() * 3));
                    const isCrit2 = isFoxCritBoosted || (isSaperaviBoosted && Math.random() < 0.65);
                    if (isCrit2) {
                      secondDmg *= 2;
                      playCritSound();
                    }
                    secondTarget.hp -= secondDmg;
                    const secondLogs = [t.khinkaliDoubleShotLog(secondDmg, isCrit2)];

                    if (secondTarget.hp <= 0) {
                      applyEnemyDefeatRewards(secondTarget, secondIdx, latestEnemiesList, secondLogs);
                    }

                    setEnemies([...latestEnemiesList]);
                    setLog(prev => [...secondLogs, ...prev]);
                    processEnemyTurns(playerPosition.x, playerPosition.y, latestEnemiesList);
                    setIsAnimating(false);
                    setProjectileColor('');
                  }, 140);
                }, 90);
                return;
              }
            }

            setEnemies(latestEnemiesList);
            setLog(prev => [...nextLog, ...prev]);
            processEnemyTurns(playerPosition.x, playerPosition.y, latestEnemiesList);
          }

          setIsAnimating(false);
          setProjectileColor('');
        }, 150);
      }
    };
    animate();
  }, [gameState, playerStats.class, playerStats.atk, playerPosition, grid, enemies, hasLineOfSight, getBresenhamPath, processEnemyTurns, lang, isAnimating, isBebiaActive, isBossIntro, playLaserSound, playBebiaVoice, playCritSound, currentLevel, khinkaliTurns, saperaviTurns, arcaneTurns, evasionTurns, tickBuffs, t]);

  // --- RANGED ATTACK ON CRACKED SECRET WALL ---
  const handleRangedWallAttack = useCallback((targetX: number, targetY: number) => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isBossIntro) return;

    if (!hasLineOfSight(playerPosition.x, playerPosition.y, targetX, targetY, grid)) {
      setLog(prev => [t.losBlockedLog, ...prev]);
      return;
    }

    const path = getBresenhamPath(playerPosition.x, playerPosition.y, targetX, targetY);
    if (path.length === 0) return;

    tickBuffs();

    setIsAnimating(true);
    playLaserSound();

    const isBebia = playerStats.class === 'Bebia';
    if (isBebia) {
      playBebiaVoice();
    }
    const speed = isBebia ? 150 : 60;

    const color = playerStats.class === 'Mage'
      ? '#00e5ff'
      : playerStats.class === 'Rogue'
      ? '#00e676'
      : playerStats.class === 'Rene'
      ? '#e040fb'
      : playerStats.class === 'Sandro'
      ? '#ffeb3b'
      : playerStats.class === 'Bebia'
      ? '#ffd700'
      : '#ff1744';

    setProjectileColor(color);
    let step = 0;
    const animate = () => {
      if (step < path.length) {
        setProjectilePath([path[step]]);
        step++;
        setTimeout(animate, speed);
      } else {
        setProjectilePath([]);
        breakCrackedWall(targetX, targetY);
        setIsAnimating(false);
        setProjectileColor('');
        processEnemyTurns(playerPosition.x, playerPosition.y, enemies);
      }
    };
    animate();
  }, [gameState, isAnimating, isBebiaActive, isBossIntro, playerPosition.x, playerPosition.y, grid, hasLineOfSight, t.losBlockedLog, getBresenhamPath, tickBuffs, playLaserSound, playerStats.class, playBebiaVoice, breakCrackedWall, processEnemyTurns, enemies]);

  // --- AUTO TARGET NEAREST ---
  const fireAtNearest = useCallback(() => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isBossIntro) return;

    const validEnemies = enemies.filter(enemy => {
      return hasLineOfSight(playerPosition.x, playerPosition.y, enemy.x, enemy.y, grid);
    });

    if (validEnemies.length === 0) {
      // Check if there is a cracked secret wall 'W' in line of sight
      let crackedWallTarget: Position | null = null;
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if (grid[y] && grid[y][x] === 'W') {
            if (hasLineOfSight(playerPosition.x, playerPosition.y, x, y, grid)) {
              crackedWallTarget = { x, y };
              break;
            }
          }
        }
        if (crackedWallTarget) break;
      }

      if (crackedWallTarget) {
        handleRangedWallAttack(crackedWallTarget.x, crackedWallTarget.y);
        return;
      }

      setLog(prev => [t.noTargetsLog, ...prev]);
      return;
    }

    if (playerStats.class === 'Bebia') {
      setIsAnimating(true);
      playLaserSound();
      playBebiaVoice();

      const paths = validEnemies.map(enemy => 
        getBresenhamPath(playerPosition.x, playerPosition.y, enemy.x, enemy.y)
      );
      
      const maxSteps = Math.max(...paths.map(p => p.length), 0);
      setProjectileColor('#ffd700');

      let step = 0;
      const speed = 150; // Slower speed for Bebia's kachapuri

      const animate = () => {
        if (step < maxSteps) {
          const activeCells = paths
            .map(p => p[step])
            .filter(cell => cell !== undefined);
          setProjectilePath(activeCells);
          step++;
          setTimeout(animate, speed);
        } else {
          setProjectilePath([]);
          
          const targets = validEnemies.map(enemy => ({ x: enemy.x, y: enemy.y }));
          setExplosionPositions(targets);

          setTimeout(() => {
            setExplosionPositions([]);

            const updatedEnemies = [...enemies];
            const nextLogEntries: string[] = [];
            let currentGrid = grid;

            validEnemies.forEach(enemy => {
              const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
              if (enemyIndex === -1) return;

              const target = updatedEnemies[enemyIndex];
              const ex = target.x;
              const ey = target.y;

              // Turn to gold
              currentGrid = currentGrid.map((row, y) =>
                row.map((cell, x) => (x === ex && y === ey ? 'G' : cell))
              );

              nextLogEntries.push(t.fireWeaponLog(getWeaponName('Bebia', lang), 999));
              if (target.isBoss) {
                nextLogEntries.push(t.bossDefeatedLog);
                setScore(prev => prev + 100);
              } else {
                nextLogEntries.push(t.enemyDefeatedLog);
                setScore(prev => prev + 20);
              }

              updatedEnemies.splice(enemyIndex, 1);
              setMonstersKilled(prev => prev + 1);
            });

            setGrid(currentGrid);
            setEnemies(updatedEnemies);
            setGoldValues(prev => {
              const updated = { ...prev };
              for (const enemy of validEnemies) {
                updated[`${enemy.x},${enemy.y}`] = enemy.isBoss ? 50 : Math.floor(Math.random() * 16) + (10 + currentLevel * 2);
              }
              return updated;
            });
            setLog(prev => [...nextLogEntries, ...prev]);
            processEnemyTurns(playerPosition.x, playerPosition.y, updatedEnemies);

            setIsAnimating(false);
            setProjectileColor('');
          }, 150);
        }
      };
      animate();
      return;
    }

    validEnemies.sort((a, b) => {
      const distA = Math.sqrt((a.x - playerPosition.x) ** 2 + (a.y - playerPosition.y) ** 2);
      const distB = Math.sqrt((b.x - playerPosition.x) ** 2 + (b.y - playerPosition.y) ** 2);
      return distA - distB;
    });

    handleRangedAttack(validEnemies[0]);
  }, [gameState, enemies, playerPosition, grid, hasLineOfSight, handleRangedAttack, handleRangedWallAttack, lang, playerStats.class, getBresenhamPath, processEnemyTurns, isAnimating, isBossIntro, playLaserSound, playBebiaVoice, t.noTargetsLog, t.fireWeaponLog, t.bossDefeatedLog, t.enemyDefeatedLog, currentLevel]);

  // --- CLICK INTERACTION ---
  const handleCellClick = useCallback((x: number, y: number) => {
    if (gameState !== 'PLAYING' || isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;
    const clickedEnemy = enemies.find(e => e.x === x && e.y === y);
    if (clickedEnemy) {
      handleRangedAttack(clickedEnemy);
      return;
    }
    if (grid[y] && grid[y][x] === 'W') {
      handleRangedWallAttack(x, y);
      return;
    }
  }, [gameState, isAnimating, isBebiaActive, isSopoActive, isBossIntro, enemies, grid, handleRangedAttack, handleRangedWallAttack]);

  const handleCellHover = useCallback((pos: { x: number; y: number } | null) => {
    setHoveredCell(prev => {
      if (prev === null && pos === null) return prev;
      if (prev !== null && pos !== null && prev.x === pos.x && prev.y === pos.y) return prev;
      return pos;
    });
  }, []);

  // --- CELL HOVER TOOLTIP HELPER ---
  const getCellTooltip = useCallback((x: number, y: number) => {
    // 1. Player check
    if (x === playerPosition.x && y === playerPosition.y) {
      const pName = getClassName(playerStats.class, lang);
      const wName = getWeaponName(playerStats.class, lang);
      const atkBuffEn = `${khinkaliTurns > 0 ? ` (+8 🥟 [${khinkaliTurns}t])` : ''}${arcaneTurns > 0 ? ` (+10 📖 [${arcaneTurns}t])` : ''}`;
      const atkBuffKa = `${khinkaliTurns > 0 ? ` (+8 🥟 [${khinkaliTurns}სვ])` : ''}${arcaneTurns > 0 ? ` (+10 📖 [${arcaneTurns}სვ])` : ''}`;
      const defBuffEn = `${shieldTurns > 0 ? ` (+8 🍇 [${shieldTurns}t])` : ''}${phalanxTurns > 0 ? ` (+10 🛡️ [${phalanxTurns}t])` : ''}${saperaviTurns > 0 ? ` (-2 🍷 [${saperaviTurns}t])` : ''}`;
      const defBuffKa = `${shieldTurns > 0 ? ` (+8 🍇 [${shieldTurns}სვ])` : ''}${phalanxTurns > 0 ? ` (+10 🛡️ [${phalanxTurns}სვ])` : ''}${saperaviTurns > 0 ? ` (-2 🍷 [${saperaviTurns}სვ])` : ''}`;
      const supraNoteEn = `${evasionTurns > 0 ? ` | 🦊 Evade+Crit [${evasionTurns}t]` : ''}${saperaviTurns > 0 ? ` | 🍷 65% 2x Crit` : ''}`;
      const supraNoteKa = `${evasionTurns > 0 ? ` | 🦊 აცილება+კრიტი [${evasionTurns}სვ]` : ''}${saperaviTurns > 0 ? ` | 🍷 65% 2x კრიტი` : ''}`;
      const accentColor = evasionTurns > 0 ? '#e040fb' : (phalanxTurns > 0 ? '#ffd700' : (arcaneTurns > 0 ? '#00e5ff' : (saperaviTurns > 0 ? '#ff4081' : (khinkaliTurns > 0 ? '#ff9100' : (shieldTurns > 0 ? '#e040fb' : '#00e5ff')))));
      if (lang === 'en') {
        return {
          title: `${getClassEmoji(playerStats.class)} ${pName}`,
          subtitle: `Player Character`,
          stats: `HP: ${playerStats.hp}/${playerStats.maxHp} | ATK: ${playerStats.atk}${atkBuffEn} | DEF: ${playerStats.def}${defBuffEn}`,
          extra: `Weapon: ${wName}${khinkaliTurns > 0 ? ' (Double-Shot)' : ''}${supraNoteEn}`,
          accent: accentColor
        };
      } else {
        return {
          title: `${getClassEmoji(playerStats.class)} ${pName}`,
          subtitle: `მოთამაშე`,
          stats: `სიცოცხლე: ${playerStats.hp}/${playerStats.maxHp} | შეტევა: ${playerStats.atk}${atkBuffKa} | დაცვა: ${playerStats.def}${defBuffKa}`,
          extra: `იარაღი: ${wName}${khinkaliTurns > 0 ? ' (ორმაგი სროლა)' : ''}${supraNoteKa}`,
          accent: accentColor
        };
      }
    }

    // 2. Enemy check
    const enemy = enemies.find(e => e.x === x && e.y === y);
    if (enemy) {
      const glyph = getEnemyGlyph(currentLevel, enemy.id, enemy.isBoss);
      const enemyName = getEnemyName(currentLevel, lang, enemy.isBoss);
      const stunNoteEn = enemy.stunTurns && enemy.stunTurns > 0 ? ` | 💫 Stunned (${enemy.stunTurns}t)` : '';
      const stunNoteKa = enemy.stunTurns && enemy.stunTurns > 0 ? ` | 💫 გაშეშებული (${enemy.stunTurns}სვ)` : '';
      if (lang === 'en') {
        return {
          title: `${glyph} ${enemyName}`,
          subtitle: enemy.isBoss ? `Final Dungeon Master` : (currentLevel === TOTAL_LEVELS ? `Elite Minion` : `Invader`),
          stats: `HP: ${enemy.hp}/${enemy.maxHp || enemy.hp} | ATK: ${enemy.atk}${stunNoteEn}`,
          extra: enemy.isBoss ? `Defeat to unlock the exit portal!` : `Click or press Space/F to attack`,
          accent: enemy.stunTurns && enemy.stunTurns > 0 ? '#00e5ff' : (enemy.isBoss ? '#ff0055' : '#ff1744')
        };
      } else {
        return {
          title: `${glyph} ${enemyName}`,
          subtitle: enemy.isBoss ? `მთავარი ბოსი` : (currentLevel === TOTAL_LEVELS ? `ელიტური მცველი` : `დამპყრობელი`),
          stats: `სიცოცხლე: ${enemy.hp}/${enemy.maxHp || enemy.hp} | შეტევა: ${enemy.atk}${stunNoteKa}`,
          extra: enemy.isBoss ? `დაამარცხეთ გასასვლელის გასახსნელად!` : `დააჭირეთ ან გამოიყენეთ Space/F შეტევისთვის`,
          accent: enemy.stunTurns && enemy.stunTurns > 0 ? '#00e5ff' : (enemy.isBoss ? '#ff0055' : '#ff1744')
        };
      }
    }

    // 3. Dominick (during Sopo proposal sequence)
    if (dominickPosition && dominickPosition.x === x && dominickPosition.y === y) {
      return {
        title: `🤵🏻‍♂️ Dominick`,
        subtitle: lang === 'en' ? `Sopo's Groom` : `სოფოს რჩეული`,
        stats: lang === 'en' ? `The greatest adventure` : `უდიდესი თავგადასავალი`,
        extra: lang === 'en' ? `Destined for ultimate victory` : `საბოლოო გამარჯვება`,
        accent: '#ff69b4'
      };
    }

    // 4. Powerups check
    const cell = grid[y] ? grid[y][x] : '';
    if (cell === 'B') {
      if (lang === 'en') {
        return {
          title: `🍾 ${t.borjomiTitle}`,
          subtitle: t.borjomiDesc,
          stats: t.borjomiStats,
          extra: t.borjomiExtra,
          accent: '#00e5ff'
        };
      } else {
        return {
          title: `🍾 ${t.borjomiTitle}`,
          subtitle: t.borjomiDesc,
          stats: t.borjomiStats,
          extra: t.borjomiExtra,
          accent: '#00e5ff'
        };
      }
    }

    if (cell === 'C') {
      if (lang === 'en') {
        return {
          title: `🍇 ${t.churchkhelaTitle}`,
          subtitle: t.churchkhelaDesc,
          stats: t.churchkhelaStats,
          extra: t.churchkhelaExtra,
          accent: '#e040fb'
        };
      } else {
        return {
          title: `🍇 ${t.churchkhelaTitle}`,
          subtitle: t.churchkhelaDesc,
          stats: t.churchkhelaStats,
          extra: t.churchkhelaExtra,
          accent: '#e040fb'
        };
      }
    }

    if (cell === 'K') {
      return {
        title: `🥟 ${t.khinkaliTitle}`,
        subtitle: t.khinkaliDesc,
        stats: t.khinkaliStats,
        extra: t.khinkaliExtra,
        accent: '#ff9100'
      };
    }

    if (cell === 'V') {
      return {
        title: `🍷 ${t.saperaviTitle}`,
        subtitle: t.saperaviDesc,
        stats: t.saperaviStats,
        extra: t.saperaviExtra,
        accent: '#ff4081'
      };
    }

    if (cell === 'U') {
      const cls = playerStats.class;
      const uIcon = cls === 'Fighter' ? '💍' : cls === 'Rogue' ? '📸' : cls === 'Mage' ? '📖' : cls === 'Rene' ? '🦊' : cls === 'Sandro' ? '🛡️' : '🇬🇪';
      const uTitle = cls === 'Fighter'
        ? (lang === 'en' ? 'Proposal Ring Scroll' : 'ნიშნობის ბეჭედი')
        : cls === 'Rogue'
        ? (lang === 'en' ? 'Camera Flash Charge' : 'კამერის ფლეშის დამუხტვა')
        : cls === 'Mage'
        ? (lang === 'en' ? 'Chapter Storm Tome' : 'თავების ქარიშხლის ტომი')
        : cls === 'Rene'
        ? (lang === 'en' ? 'Fox Dash Charm' : 'მელიის ნახტომის ამულეტი')
        : cls === 'Sandro'
        ? (lang === 'en' ? 'Khevsurian Phalanx Crest' : 'ხევსურული ფალანგის ნიშანი')
        : (lang === 'en' ? 'Supra Blessing Scroll' : 'სუფრის ლოცვა-კურთხევა');
      const uSubtitle = lang === 'en' ? '+1 Ultimate Charge' : '+1 ულტიმატუმის დამუხტვა';
      const uStats = lang === 'en' ? 'Unlocks Special Class Ultimate' : 'ხსნის სპეციალურ კლასის ულტიმატუმს';
      const uExtra = lang === 'en' ? 'Step on to collect or use Auto-Collect (C)' : 'გაიარეთ ასაღებად ან გამოიყენეთ Auto-Collect (C)';
      return {
        title: `${uIcon} ${uTitle}`,
        subtitle: uSubtitle,
        stats: uStats,
        extra: uExtra,
        accent: '#ffd700'
      };
    }

    // 5. Gold / Heart drop check
    if (cell === 'G') {
      const gVal = goldValues[`${x},${y}`] || (10 + currentLevel * 2);
      const isHeart = playerStats.class === 'Fighter';
      if (lang === 'en') {
        return {
          title: isHeart ? `❤️ Heart Token` : `💰 Gold Treasure`,
          subtitle: isHeart ? `Love Token` : `Dungeon Loot`,
          stats: `Value: +${gVal} pts`,
          extra: isHeart ? `Step to collect love & points` : `Step here to collect gold`,
          accent: isHeart ? '#ff69b4' : '#ffd700'
        };
      } else {
        return {
          title: isHeart ? `❤️ სიყვარულის სიმბოლო` : `💰 ოქროს განძი`,
          subtitle: isHeart ? `სიყვარულის ძალა` : `დუნჯის ნადავლი`,
          stats: `ღირებულება: +${gVal} ქულა`,
          extra: `დაადექით შესაგროვებლად`,
          accent: isHeart ? '#ff69b4' : '#ffd700'
        };
      }
    }

    // 6. Stairs / Return Portal check
    if (cell === 'S') {
      if (isSecretRoom) {
        const returnLvl = savedFloorStateRef.current ? savedFloorStateRef.current.level : currentLevel;
        if (lang === 'en') {
          return {
            title: `🌀 ${t.secretVaultReturnPortal}`,
            subtitle: t.secretVaultReturnSubtitle,
            stats: `Target: Return to Floor ${returnLvl}`,
            extra: `Step here to return safely to your floor`,
            accent: '#00e5ff'
          };
        } else {
          return {
            title: `🌀 ${t.secretVaultReturnPortal}`,
            subtitle: t.secretVaultReturnSubtitle,
            stats: `მიზანი: დაბრუნება მე-${returnLvl} დონეზე`,
            extra: `დაადექით თქვენს დონეზე დასაბრუნებლად`,
            accent: '#00e5ff'
          };
        }
      }
      const isVictory = currentLevel === TOTAL_LEVELS;
      const isBossAlive = enemies.some(e => e.isBoss);
      if (isVictory && isBossAlive) {
        if (lang === 'en') {
          return {
            title: `🔒 Sealed Portal`,
            subtitle: `Blocked by dark magic`,
            stats: `Requirement: Slay Vault Warlord`,
            extra: `Defeat the Boss to break the seal!`,
            accent: '#ff1744'
          };
        } else {
          return {
            title: `🔒 დაბლოკილი პორტალი`,
            subtitle: `შებოჭილია ბნელი მაგიით`,
            stats: `მოთხოვნა: ბოსის განადგურება`,
            extra: `დაამარცხეთ ბოსი ბეჭდის გასატეხად!`,
            accent: '#ff1744'
          };
        }
      }
      if (lang === 'en') {
        return {
          title: isVictory ? `🏆 Vault Exit` : `🚪 Dungeon Stairs`,
          subtitle: isVictory ? `Escape the dungeon!` : `Descend deeper`,
          stats: isVictory ? `Goal: Victory!` : `Target: Level ${currentLevel + 1}`,
          extra: `Step here to proceed`,
          accent: '#ffea00'
        };
      } else {
        return {
          title: isVictory ? `🏆 გასასვლელი` : `🚪 ვაულტის კიბე`,
          subtitle: isVictory ? `გაქცევა ვაულტიდან!` : `ჩასვლა სიღრმეში`,
          stats: isVictory ? `მიზანი: გამარჯვება!` : `მიზანი: დონე ${currentLevel + 1}`,
          extra: `დაადექით გასაგრძელებლად`,
          accent: '#ffea00'
        };
      }
    }

    // 7. Secret Rift Portal check
    if (cell === 'R') {
      return {
        title: `🌀 ${t.secretPortalTitle}`,
        subtitle: t.secretPortalSubtitle,
        stats: t.secretPortalStats,
        extra: t.secretPortalExtra,
        accent: '#e040fb'
      };
    }

    // 8. Cracked Secret Wall check
    if (cell === 'W') {
      return {
        title: `🧱 ${t.crackedWallTitle}`,
        subtitle: t.crackedWallSubtitle,
        stats: t.crackedWallStats,
        extra: t.crackedWallExtra,
        accent: '#ffb74d'
      };
    }

    // 9. Wall check
    if (cell === '#') {
      return {
        title: lang === 'en' ? `🧱 Stone Wall` : `🧱 ქვის კედელი`,
        subtitle: lang === 'en' ? `Obstacle` : `დაბრკოლება`,
        stats: lang === 'en' ? `Impassable` : `გაუვალი`,
        extra: lang === 'en' ? `Blocks movement & line of sight` : `ბლოკავს მოძრაობას და ხედვას`,
        accent: '#888888'
      };
    }

    return null;
  }, [playerPosition, playerStats, lang, shieldTurns, khinkaliTurns, saperaviTurns, arcaneTurns, evasionTurns, phalanxTurns, enemies, currentLevel, dominickPosition, grid, t, goldValues, isSecretRoom]);

  // Keyboard navigation mappings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;

      // Prevent default browser scrolling and window movement for all game controls
      const PREVENT_DEFAULT_KEYS = [
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 
        ' ', 'PageUp', 'PageDown', 'Home', 'End'
      ];
      if (PREVENT_DEFAULT_KEYS.includes(e.key)) {
        e.preventDefault();
      }

      if (isAutoCollecting) {
        stopAutoCollect();
        return;
      }

      if (isSopoActive && ultimatePhase === 'FLAG') {
        if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          dismissSopoProposal();
          return;
        }
      }

      if (isAnimating || isBebiaActive || isSopoActive || isBossIntro) return;

      switch (e.key) {
        case 'ArrowUp':    case 'w': case 'W': case '8': e.preventDefault(); handleMove(0, -1); break;
        case 'ArrowDown':  case 's': case 'S': case '2': e.preventDefault(); handleMove(0, 1);  break;
        case 'ArrowLeft':  case 'a': case 'A': case '4': e.preventDefault(); handleMove(-1, 0); break;
        case 'ArrowRight': case 'd': case 'D': case '6': e.preventDefault(); handleMove(1, 0);  break;
        case 'q':          case 'Q': case '7': e.preventDefault(); handleMove(-1, -1); break;
        case 'e':          case 'E': case '9': e.preventDefault(); handleMove(1, -1);  break;
        case 'z':          case 'Z': case '1': e.preventDefault(); handleMove(-1, 1);  break;
        case '3':                              e.preventDefault(); handleMove(1, 1);   break;
        case 'c':          case 'C': case 'l': case 'L':
          e.preventDefault();
          triggerAutoCollectGold();
          break;
        case 'f':          case 'F': case ' ': e.preventDefault(); fireAtNearest(); break;
        case 'b':          case 'B': case 'u': case 'U': case 'g': case 'G': case 'p': case 'P':
          e.preventDefault();
          triggerClassUltimate();
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPosition, gameState, enemies, grid, playerStats, fireAtNearest, isAnimating, isBebiaActive, isSopoActive, ultimatePhase, isBossIntro, isAutoCollecting, triggerClassUltimate, triggerAutoCollectGold, stopAutoCollect, dismissSopoProposal]);

  // Weapon & Ultimate meta calculations
  const weaponName = getWeaponName(playerStats.class, lang);
  const hasSecretsOnFloor = grid.some(row => row.some(cell => cell === 'W' || cell === 'R'));
  const ultimateUI = (() => {
    switch (playerClass) {
      case 'Fighter':
        return {
          label: isSopoActive ? t.sopoActive : `${t.sopoUltimate} (x${ultimateCharges})`,
          mobileIcon: '💍',
          color: '#ff69b4',
          glow: 'rgba(255,105,180,0.35)',
          isActive: isSopoActive,
          canUse: enemies.length > 0,
        };
      case 'Rogue':
        return {
          label: activeClassOverlay === 'CAMERA_FLASH' ? t.irinkaActive : `${t.irinkaUltimate} (x${ultimateCharges})`,
          mobileIcon: '📸',
          color: '#ffee58',
          glow: 'rgba(255,238,88,0.35)',
          isActive: activeClassOverlay === 'CAMERA_FLASH',
          canUse: enemies.length > 0 || hasSecretsOnFloor,
        };
      case 'Mage':
        return {
          label: activeClassOverlay === 'CHAPTER_STORM' ? t.christineActive : `${t.christineUltimate} (x${ultimateCharges})`,
          mobileIcon: '📖',
          color: '#00e5ff',
          glow: 'rgba(0,229,255,0.35)',
          isActive: activeClassOverlay === 'CHAPTER_STORM',
          canUse: enemies.length > 0,
        };
      case 'Rene':
        return {
          label: activeClassOverlay === 'FOX_DASH' ? t.reneActive : `${t.reneUltimate} (x${ultimateCharges})`,
          mobileIcon: '🦊',
          color: '#e040fb',
          glow: 'rgba(224,64,251,0.35)',
          isActive: activeClassOverlay === 'FOX_DASH',
          canUse: enemies.length > 0,
        };
      case 'Sandro':
        return {
          label: activeClassOverlay === 'PHALANX' ? t.sandroActive : `${t.sandroUltimate} (x${ultimateCharges})`,
          mobileIcon: '🛡️',
          color: '#ffd700',
          glow: 'rgba(255,215,0,0.35)',
          isActive: activeClassOverlay === 'PHALANX',
          canUse: enemies.length > 0,
        };
      case 'Bebia':
      default:
        return {
          label: isBebiaActive ? t.bebiaActive : `${t.bebiaUltimate} (x${ultimateCharges})`,
          mobileIcon: '🇬🇪',
          color: '#00e5ff',
          glow: 'rgba(0,229,255,0.35)',
          isActive: isBebiaActive,
          canUse: enemies.length > 0,
        };
    }
  })();
  const isUltimateDisabled = ultimateUI.isActive || isAnimating || !ultimateUI.canUse || isBossIntro || ultimateCharges === 0;

  // --- RENDERING VIEWS ---
  if (gameState === 'START') {
    return (
      <div style={styles.container}>
        <div style={styles.backLinkAbsolute}>
          <a href="/" style={styles.navLink}>
            {t.backToHome}
          </a>
        </div>
        <h1 style={{ ...styles.title, marginBottom: '20px', fontSize: '2.5rem', textAlign: 'center' }}>
          CHOOSE LANGUAGE / აირჩიეთ ენა
        </h1>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', width: '100%', maxWidth: '500px', marginTop: '20px' }}>
          <button 
            onClick={() => { setLang('en'); setGameState('SELECT_CHARACTER'); }} 
            style={{ ...styles.btn, fontSize: '1.2rem', padding: '20px 40px', borderColor: '#ffd700', color: '#ffd700' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#ffd700'; e.currentTarget.style.color = '#000'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#111'; e.currentTarget.style.color = '#ffd700'; }}
          >
            🇬🇧 English
          </button>
          <button 
            onClick={() => { setLang('ka'); setGameState('SELECT_CHARACTER'); }} 
            style={{ ...styles.btn, fontSize: '1.2rem', padding: '20px 40px', borderColor: '#ffd700', color: '#ffd700' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#ffd700'; e.currentTarget.style.color = '#000'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#111'; e.currentTarget.style.color = '#ffd700'; }}
          >
            🇬🇪 ქართული (Georgian)
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'SELECT_CHARACTER') {
    return (
      <div style={styles.container}>
        <div style={styles.backLinkAbsolute}>
          <button 
            onClick={() => setGameState('START')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#00e5ff', 
              cursor: 'pointer', 
              fontFamily: GEORGIAN_MONO_FONT, 
              fontSize: '14px',
              fontWeight: 'bold',
              padding: 0,
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            {lang === 'en' ? '← Back to Languages' : '← უკან ენის არჩევაზე'}
          </button>
        </div>
        <h1 style={styles.title}>{t.title}</h1>
        <p style={styles.subtitle}>{t.subtitle}</p>

        {/* High Scores & Hall of Fame Banner */}
        <div style={{
          maxWidth: '560px',
          width: '100%',
          margin: '0 auto 20px auto',
          background: 'linear-gradient(135deg, rgba(20, 24, 33, 0.95), rgba(10, 14, 22, 0.98))',
          border: '2px solid #ffd700',
          borderRadius: '8px',
          padding: '12px 16px',
          boxShadow: '0 4px 20px rgba(255, 215, 0, 0.15), inset 0 0 10px rgba(255, 215, 0, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            borderBottom: '1px solid rgba(255, 215, 0, 0.2)',
            paddingBottom: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffd700', fontWeight: 'bold', fontSize: '14px' }}>
              <span style={{ fontSize: '18px' }}>🏆</span>
              <span>{t.allTimeHighScore}: <span style={{ fontSize: '18px', color: '#fff', textShadow: '0 0 8px #ffd700' }}>{highScores.allTimeHighScore}</span></span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                onClick={() => setShowHistoryModal(prev => !prev)}
                style={{
                  background: showHistoryModal ? '#ffd700' : 'rgba(255, 215, 0, 0.1)',
                  color: showHistoryModal ? '#000' : '#ffd700',
                  border: '1px solid #ffd700',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontFamily: GEORGIAN_MONO_FONT,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {showHistoryModal ? t.hideRunHistory : t.viewRunHistory}
              </button>
              {highScores.totalRuns > 0 && (
                <button
                  onClick={handleResetRecords}
                  title={t.resetRecords}
                  style={{
                    background: 'none',
                    color: '#888',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    fontFamily: GEORGIAN_MONO_FONT,
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#ff5252'; e.currentTarget.style.borderColor = '#ff5252'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#888'; e.currentTarget.style.borderColor = '#444'; }}
                >
                  🗑️
                </button>
              )}
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
            gap: '8px',
            fontSize: '12px',
            color: '#ccc',
            textAlign: 'center'
          }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px 8px', borderRadius: '4px' }}>
              <div style={{ color: '#888', fontSize: '11px' }}>{t.deepestFloor}</div>
              <div style={{ color: '#00e5ff', fontWeight: 'bold', fontSize: '15px' }}>{t.floorReachedBadge} {highScores.deepestFloor} / 5</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px 8px', borderRadius: '4px' }}>
              <div style={{ color: '#888', fontSize: '11px' }}>{t.totalVictories}</div>
              <div style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '15px' }}>{highScores.totalVictories}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px 8px', borderRadius: '4px' }}>
              <div style={{ color: '#888', fontSize: '11px' }}>{t.totalRuns}</div>
              <div style={{ color: '#e0e0e0', fontWeight: 'bold', fontSize: '15px' }}>{highScores.totalRuns}</div>
            </div>
          </div>

          {/* Collapsible History Drawer */}
          {showHistoryModal && (
            <div style={{
              marginTop: '6px',
              paddingTop: '10px',
              borderTop: '1px dashed rgba(255, 215, 0, 0.3)'
            }}>
              <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: 'bold', marginBottom: '8px' }}>
                {t.recentRuns} ({highScores.recentRuns.length})
              </div>
              {highScores.recentRuns.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#888', fontStyle: 'italic', padding: '8px 0' }}>
                  {t.noRecordsYet}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                  {highScores.recentRuns.map((run, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 10px',
                        backgroundColor: 'rgba(0,0,0,0.4)',
                        borderRadius: '4px',
                        borderLeft: run.outcome === 'VICTORY' ? '3px solid #4caf50' : '3px solid #f44336',
                        fontSize: '11px',
                        flexWrap: 'wrap',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{getClassEmoji(run.playerClass)}</span>
                        <span style={{ fontWeight: 'bold', color: '#fff' }}>{getClassName(run.playerClass, lang)}</span>
                        <span style={{
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontSize: '9px',
                          fontWeight: 'bold',
                          backgroundColor: run.outcome === 'VICTORY' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)',
                          color: run.outcome === 'VICTORY' ? '#4caf50' : '#f44336'
                        }}>
                          {run.outcome === 'VICTORY' ? t.victoryBadge : t.defeatBadge}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#aaa' }}>
                        <span>{t.floorReachedBadge} {run.levelReached}</span>
                        <span style={{ color: '#ffd700', fontWeight: 'bold' }}>{run.score} pts</span>
                        <span style={{ color: '#666', fontSize: '10px' }}>
                          {new Date(run.timestamp).toLocaleDateString(lang === 'ka' ? 'ka-GE' : 'en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mode Selector Toggle: Campaign vs Direct Boss Fight */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '25px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setStartingMode('CAMPAIGN')}
            style={{
              padding: '10px 18px',
              fontSize: '13px',
              backgroundColor: startingMode === 'CAMPAIGN' ? '#ffd700' : '#111',
              color: startingMode === 'CAMPAIGN' ? '#000' : '#ffd700',
              border: '2px solid #ffd700',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontFamily: GEORGIAN_MONO_FONT,
              boxShadow: startingMode === 'CAMPAIGN' ? '0 0 12px rgba(255,215,0,0.5)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            {lang === 'en' ? '🏰 Standard Run (Floor 1)' : '🏰 სტანდარტული თამაში (დონე 1)'}
          </button>
          <button
            onClick={() => setStartingMode('BOSS')}
            style={{
              padding: '10px 18px',
              fontSize: '13px',
              backgroundColor: startingMode === 'BOSS' ? '#ff1744' : '#111',
              color: startingMode === 'BOSS' ? '#fff' : '#ff1744',
              border: '2px solid #ff1744',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontFamily: GEORGIAN_MONO_FONT,
              boxShadow: startingMode === 'BOSS' ? '0 0 15px rgba(255,23,68,0.7)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            {lang === 'en' ? '👹 Direct Boss Fight (Floor 5)' : '👹 ბოსთან ბრძოლა (დონე 5)'}
          </button>
        </div>

        <div style={styles.selectionZone}>
          {(['Fighter', 'Mage', 'Rogue', 'Rene', 'Sandro', 'Bebia'] as CharacterClass[]).map(cls => {
            const classBest = highScores.classBests[cls];
            return (
              <button 
                key={cls} 
                onClick={() => startGame(cls, startingMode === 'BOSS' ? TOTAL_LEVELS : 1)} 
                style={{
                  ...styles.btn,
                  borderColor: startingMode === 'BOSS' ? '#ff1744' : '#444',
                  boxShadow: startingMode === 'BOSS' ? '0 0 8px rgba(255,23,68,0.3)' : 'none'
                }}
              >
                {getClassEmoji(cls)} {getClassName(cls, lang)} <br />
                <span style={{ fontSize: '12px', opacity: 0.8 }}>
                  {t.hp}: {CLASS_PRESETS[cls].hp} | {t.atk}: {CLASS_PRESETS[cls].atk}
                </span>

                {/* Personal Best Badge */}
                <div style={{
                  marginTop: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  backgroundColor: classBest && classBest > 0 ? 'rgba(255, 215, 0, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                  color: classBest && classBest > 0 ? '#ffd700' : '#888',
                  border: classBest && classBest > 0 ? '1px solid rgba(255, 215, 0, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <span>⭐</span>
                  <span>{t.bestLabel}: {classBest && classBest > 0 ? `${classBest} pts` : '—'}</span>
                </div>

                {startingMode === 'BOSS' && (
                  <div style={{ marginTop: '6px', fontSize: '11px', color: '#ff5252', fontWeight: 'bold' }}>
                    {lang === 'en' ? '⚔️ Enter Boss Arena' : '⚔️ ბოსის არენაზე შესვლა'}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (gameState === 'VICTORY') {
    return (
      <div style={styles.container}>
        <div style={styles.backLinkAbsolute}>
          <a href="/" style={styles.navLink}>
            {t.backToHome}
          </a>
        </div>
        <button
          onClick={() => setLang(prev => prev === 'en' ? 'ka' : 'en')}
          className="lang-toggle-btn"
          style={styles.langBtn}
        >
          {lang === 'en' ? '🌐 English' : '🌐 ქართული'}
        </button>

        <h1 style={{ ...styles.title, color: '#4caf50', marginBottom: '8px' }}>
          {t.congrats} {getClassName(playerClass, lang).toUpperCase()}
        </h1>

        <GeorgianHillVictoryScene charClass={playerClass} lang={lang} />

        {lastRunSummary?.isNewAllTimeBest && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(255,215,0,0.2), rgba(255,215,0,0.4), rgba(255,215,0,0.2))',
            border: '2px solid #ffd700',
            color: '#ffd700',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '16px',
            textAlign: 'center',
            marginBottom: '16px',
            boxShadow: '0 0 20px rgba(255,215,0,0.6)'
          }}>
            {t.newHighScoreBanner}
          </div>
        )}
        {!lastRunSummary?.isNewAllTimeBest && lastRunSummary?.isNewClassBest && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(0,229,255,0.2), rgba(0,229,255,0.4), rgba(0,229,255,0.2))',
            border: '2px solid #00e5ff',
            color: '#00e5ff',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '15px',
            textAlign: 'center',
            marginBottom: '16px',
            boxShadow: '0 0 15px rgba(0,229,255,0.5)'
          }}>
            {t.newClassRecordBanner}
          </div>
        )}

        <div style={{ fontSize: '1.2rem', marginBottom: '30px', textAlign: 'center', lineHeight: '1.6' }}>
          <div style={{ color: '#ffd700' }}>{t.goldCollected}: <strong>{goldCollected}</strong></div>
          <div style={{ color: '#ff1744' }}>{t.monstersKilled}: <strong>{monstersKilled}</strong> (+{monstersKilled * 20} pts)</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '15px', borderTop: '1px solid #333', paddingTop: '10px' }}>
            {t.finalScore}: <span style={{ color: '#ffd700' }}>{score}</span>
          </div>
          <div style={{
            marginTop: '10px',
            display: 'flex',
            justifyContent: 'center',
            gap: '15px',
            fontSize: '12px',
            color: '#aaa',
            flexWrap: 'wrap'
          }}>
            <div>
              {t.classBestComparison} ({getClassName(playerClass, lang)}): <strong style={{ color: '#ffd700' }}>{Math.max(highScores.classBests[playerClass] ?? 0, score)}</strong>
            </div>
            <div>•</div>
            <div>
              {t.allTimeBestComparison}: <strong style={{ color: '#ffd700' }}>{Math.max(highScores.allTimeHighScore, score)}</strong>
            </div>
          </div>
        </div>
        <button onClick={() => setGameState('START')} style={styles.btn}>{t.runAgain}</button>
      </div>
    );
  }

  if (gameState === 'DEFEAT') {
    return (
      <div style={styles.container}>
        <div style={styles.backLinkAbsolute}>
          <a href="/" style={styles.navLink}>
            {t.backToHome}
          </a>
        </div>
        <button
          onClick={() => setLang(prev => prev === 'en' ? 'ka' : 'en')}
          className="lang-toggle-btn"
          style={styles.langBtn}
        >
          {lang === 'en' ? '🌐 English' : '🌐 ქართული'}
        </button>
        <h1 style={{ ...styles.title, color: '#f44336' }}>{t.youDied}</h1>
        <p style={{ ...styles.subtitle, fontStyle: 'italic' }}>
          {t.deathDesc}
        </p>

        {lastRunSummary?.isNewAllTimeBest && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(255,215,0,0.2), rgba(255,215,0,0.4), rgba(255,215,0,0.2))',
            border: '2px solid #ffd700',
            color: '#ffd700',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '15px',
            textAlign: 'center',
            marginBottom: '16px',
            boxShadow: '0 0 15px rgba(255,215,0,0.5)'
          }}>
            {t.newHighScoreBanner}
          </div>
        )}
        {!lastRunSummary?.isNewAllTimeBest && lastRunSummary?.isNewClassBest && (
          <div style={{
            background: 'linear-gradient(90deg, rgba(0,229,255,0.2), rgba(0,229,255,0.4), rgba(0,229,255,0.2))',
            border: '2px solid #00e5ff',
            color: '#00e5ff',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '14px',
            textAlign: 'center',
            marginBottom: '16px',
            boxShadow: '0 0 12px rgba(0,229,255,0.4)'
          }}>
            {t.newClassRecordBanner}
          </div>
        )}

        <div style={{ fontSize: '1.2rem', marginBottom: '30px', textAlign: 'center', lineHeight: '1.6' }}>
          <div>{t.levelReached}: <strong>{currentLevel}</strong></div>
          <div style={{ color: '#ffd700' }}>{t.goldCollected}: <strong>{goldCollected}</strong></div>
          <div style={{ color: '#ff1744' }}>{t.monstersKilled}: <strong>{monstersKilled}</strong> (+{monstersKilled * 20} pts)</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '15px', borderTop: '1px solid #333', paddingTop: '10px' }}>
            {t.finalScore}: <span style={{ color: '#ffd700' }}>{score}</span>
          </div>
          <div style={{
            marginTop: '10px',
            display: 'flex',
            justifyContent: 'center',
            gap: '15px',
            fontSize: '12px',
            color: '#aaa',
            flexWrap: 'wrap'
          }}>
            <div>
              {t.classBestComparison} ({getClassName(playerClass, lang)}): <strong style={{ color: '#ffd700' }}>{Math.max(highScores.classBests[playerClass] ?? 0, score)}</strong>
            </div>
            <div>•</div>
            <div>
              {t.allTimeBestComparison}: <strong style={{ color: '#ffd700' }}>{Math.max(highScores.allTimeHighScore, score)}</strong>
            </div>
          </div>
        </div>
        <button onClick={() => setGameState('START')} style={styles.btn}>{t.tryAgain}</button>
      </div>
    );
  }

  return (
    <div className="game-view" style={styles.gameView}>
      <style dangerouslySetInnerHTML={{__html: `
        .lang-toggle-btn:hover {
          background-color: #222 !important;
          border-color: #00e5ff !important;
          color: #00e5ff !important;
        }
        @keyframes bebia-shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(0px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(2px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(2px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        @keyframes bebia-flash {
          0% { background-color: rgba(255, 23, 68, 0.4); }
          50% { background-color: rgba(255, 255, 255, 0.4); }
          100% { background-color: rgba(255, 23, 68, 0.4); }
        }
        @keyframes flag-zoom {
          0% { transform: scale(0.1); opacity: 0; }
          15% { transform: scale(1.1); opacity: 1; }
          20% { transform: scale(1); opacity: 1; }
          75% { transform: scale(1); opacity: 1; }
          90% { transform: scale(15); opacity: 1; }
          100% { transform: scale(25); opacity: 0; }
        }
        @keyframes card-zoom-in {
          0% { transform: scale(0.1); opacity: 0; }
          70% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulsate {
          0% { box-shadow: 0 0 8px rgba(0, 229, 255, 0.4); border-color: #00e5ff; }
          50% { box-shadow: 0 0 16px rgba(0, 229, 255, 0.8), 0 0 20px rgba(255, 23, 68, 0.4); border-color: #ff1744; }
          100% { box-shadow: 0 0 8px rgba(0, 229, 255, 0.4); border-color: #00e5ff; }
        }
        .bebia-crashing-grid {
          animation: bebia-shake 0.15s infinite !important;
          position: relative !important;
        }
        .bebia-overlay-flash {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          animation: bebia-flash 0.5s infinite !important;
          pointer-events: none !important;
          z-index: 10 !important;
        }
        .bebia-flag-container {
          position: absolute !important;
          top: 10% !important;
          left: 10% !important;
          width: 80% !important;
          height: 80% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          z-index: 15 !important;
          pointer-events: none !important;
          animation: flag-zoom 2s forwards !important;
          filter: drop-shadow(0 0 20px rgba(255, 0, 0, 0.6)) !important;
        }
        @keyframes sopo-pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.02); }
          100% { transform: scale(1); }
        }
        @keyframes sopo-flash {
          0% { background-color: rgba(255, 105, 180, 0.35); }
          50% { background-color: rgba(255, 255, 255, 0.35); }
          100% { background-color: rgba(255, 105, 180, 0.35); }
        }
        .sopo-loving-grid {
          animation: sopo-pulse 1s infinite ease-in-out !important;
          position: relative !important;
        }
        .sopo-overlay-flash {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          animation: sopo-flash 0.5s infinite !important;
          pointer-events: none !important;
          z-index: 10 !important;
        }
        .sopo-proposal-container {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          z-index: 25 !important;
          pointer-events: auto !important;
          animation: card-zoom-in 0.4s ease-out forwards !important;
          background: rgba(0, 0, 0, 0.7) !important;
          backdrop-filter: blur(4px) !important;
        }
        @keyframes boss-backdrop-fade {
          0% { opacity: 0; }
          12% { opacity: 1; }
          85% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes boss-shake {
          0% { transform: translate(3px, 2px) rotate(0deg); }
          10% { transform: translate(-3px, -3px) rotate(-1deg); }
          20% { transform: translate(-4px, 2px) rotate(1deg); }
          30% { transform: translate(4px, 3px) rotate(0deg); }
          40% { transform: translate(2px, -2px) rotate(1deg); }
          50% { transform: translate(-3px, 4px) rotate(-1deg); }
          60% { transform: translate(-4px, 2px) rotate(0deg); }
          70% { transform: translate(4px, 2px) rotate(-1deg); }
          80% { transform: translate(-2px, -3px) rotate(1deg); }
          90% { transform: translate(3px, 3px) rotate(0deg); }
          100% { transform: translate(2px, -3px) rotate(-1deg); }
        }
        @keyframes boss-flash {
          0% { background-color: rgba(255, 0, 30, 0.4); }
          25% { background-color: rgba(0, 0, 0, 0.75); }
          50% { background-color: rgba(255, 23, 68, 0.45); }
          75% { background-color: rgba(30, 0, 5, 0.7); }
          100% { background-color: rgba(255, 0, 30, 0.3); }
        }
        @keyframes boss-summon-rift {
          0% { transform: scale(0.2) rotate(0deg); filter: drop-shadow(0 0 6px #ba68c8); opacity: 0.4; }
          40% { transform: scale(1.4) rotate(220deg); filter: drop-shadow(0 0 16px #e040fb); opacity: 1; }
          70% { transform: scale(1.7) rotate(420deg); filter: drop-shadow(0 0 24px #ff0055); opacity: 1; }
          100% { transform: scale(1.9) rotate(720deg); filter: drop-shadow(0 0 30px #ff1744); opacity: 0.9; }
        }
        @keyframes boss-meteor-slam {
          0% { transform: translateY(-160px) scale(4); opacity: 0; filter: drop-shadow(0 -40px 25px #ff1744); }
          55% { transform: translateY(0) scale(1.7); opacity: 1; filter: drop-shadow(0 0 35px #ff1744); }
          70% { transform: translateY(-14px) scale(1.3); }
          85% { transform: translateY(0) scale(1.5); }
          100% { transform: translateY(0) scale(1.35); }
        }
        @keyframes boss-roar-pulse {
          0% { transform: scale(1.35) rotate(0deg); filter: drop-shadow(0 0 20px #ff0055); }
          15% { transform: scale(1.85) rotate(-5deg); filter: drop-shadow(0 0 45px #ff1744); }
          30% { transform: scale(1.7) rotate(5deg); filter: drop-shadow(0 0 55px #ffd700); }
          50% { transform: scale(1.9) rotate(-4deg); filter: drop-shadow(0 0 50px #ff0055); }
          70% { transform: scale(1.75) rotate(3deg); filter: drop-shadow(0 0 40px #ff1744); }
          85% { transform: scale(1.8) rotate(-2deg); filter: drop-shadow(0 0 45px #ffd700); }
          100% { transform: scale(1.4) rotate(0deg); filter: drop-shadow(0 0 25px #ff0055); }
        }
        @keyframes boss-active-aura {
          0% { filter: drop-shadow(0 0 8px #ff0055); transform: scale(1.12); }
          50% { filter: drop-shadow(0 0 20px #ff1744) drop-shadow(0 0 8px #ffd700); transform: scale(1.28); }
          100% { filter: drop-shadow(0 0 8px #ff0055); transform: scale(1.12); }
        }
        @keyframes boss-ground-shockwave {
          0% { transform: scale(1); background-color: rgba(255, 23, 68, 0.85); box-shadow: 0 0 20px #ff1744; }
          40% { transform: scale(1.2); background-color: rgba(255, 82, 82, 0.5); box-shadow: 0 0 15px #ff5252; }
          100% { transform: scale(1); background-color: transparent; }
        }
        @keyframes boss-banner-float {
          0% { transform: translateY(0) scale(0.9); opacity: 0; }
          20% { transform: translateY(-16px) scale(1.1); opacity: 1; }
          80% { transform: translateY(-16px) scale(1.05); opacity: 1; }
          100% { transform: translateY(-24px) scale(0.9); opacity: 0; }
        }
        .boss-intro-grid {
          animation: boss-shake 0.1s infinite !important;
          position: relative !important;
        }
        .boss-summon-portal {
          display: inline-block !important;
          font-size: 26px !important;
          animation: boss-summon-rift 0.85s linear infinite !important;
          z-index: 200 !important;
        }
        .boss-meteor-slam {
          display: inline-block !important;
          font-size: 28px !important;
          animation: boss-meteor-slam 0.85s cubic-bezier(0.1, 0.9, 0.2, 1) forwards !important;
          z-index: 200 !important;
        }
        .boss-roar-sprite {
          display: inline-block !important;
          font-size: 30px !important;
          animation: boss-roar-pulse 1.1s ease-in-out infinite !important;
          z-index: 200 !important;
        }
        .boss-combat-sprite {
          display: inline-block !important;
          font-size: 22px !important;
          animation: boss-active-aura 2s ease-in-out infinite !important;
        }
        .boss-roar-banner {
          position: absolute !important;
          bottom: 110% !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          background: rgba(20, 0, 5, 0.94) !important;
          border: 1px solid #ff1744 !important;
          box-shadow: 0 0 12px rgba(255, 23, 68, 0.8) !important;
          color: #ffd700 !important;
          padding: 2px 8px !important;
          border-radius: 4px !important;
          font-size: 11px !important;
          font-weight: bold !important;
          white-space: nowrap !important;
          pointer-events: none !important;
          z-index: 300 !important;
          animation: boss-banner-float 1.1s ease-in-out forwards !important;
        }
        @keyframes cracked-wall-pulse {
          0% { filter: drop-shadow(0 0 2px rgba(255, 183, 77, 0.4)); transform: scale(1); }
          50% { filter: drop-shadow(0 0 8px rgba(255, 183, 77, 0.9)); transform: scale(1.05); }
          100% { filter: drop-shadow(0 0 2px rgba(255, 183, 77, 0.4)); transform: scale(1); }
        }
        .cracked-wall-sprite {
          display: inline-block !important;
          animation: cracked-wall-pulse 2.2s ease-in-out infinite !important;
        }
        @keyframes secret-portal-pulse {
          0% { filter: drop-shadow(0 0 4px rgba(224, 64, 251, 0.6)) drop-shadow(0 0 8px rgba(0, 229, 255, 0.4)); transform: scale(1) rotate(0deg); }
          50% { filter: drop-shadow(0 0 12px rgba(224, 64, 251, 0.95)) drop-shadow(0 0 16px rgba(0, 229, 255, 0.8)); transform: scale(1.15) rotate(180deg); }
          100% { filter: drop-shadow(0 0 4px rgba(224, 64, 251, 0.6)) drop-shadow(0 0 8px rgba(0, 229, 255, 0.4)); transform: scale(1) rotate(360deg); }
        }
        .secret-portal-sprite {
          display: inline-block !important;
          animation: secret-portal-pulse 3s ease-in-out infinite !important;
        }
        .desktop-only-sidebar {
          scrollbar-width: thin;
          scrollbar-color: #333 transparent;
        }
        .desktop-only-sidebar::-webkit-scrollbar {
          width: 5px;
        }
        .desktop-only-sidebar::-webkit-scrollbar-track {
          background: transparent;
        }
        .desktop-only-sidebar::-webkit-scrollbar-thumb {
          background-color: #333;
          border-radius: 3px;
        }
        @media (min-width: 769px) and (max-height: 860px) {
          .game-cell {
            width: 36px !important;
            height: 36px !important;
            font-size: 19px !important;
          }
          .desktop-only-log-box {
            height: 85px !important;
            margin-top: 10px !important;
          }
        }
        @media (min-width: 769px) and (max-height: 720px) {
          .game-cell {
            width: 30px !important;
            height: 30px !important;
            font-size: 15px !important;
          }
          .desktop-only-log-box {
            height: 65px !important;
            margin-top: 6px !important;
          }
        }
        @media (max-width: 768px) {
          .game-view {
            flex-direction: column !important;
            align-items: center !important;
            overflow-x: hidden !important;
            overflow-y: auto !important;
            padding-bottom: 120px !important; /* space for mobile controls */
            height: auto !important;
            min-height: 100vh;
          }
          .desktop-only-sidebar {
            display: none !important;
          }
          .mobile-header {
            display: flex !important;
          }
          .grid-container {
            padding: 10px 0 !important;
            flex: none !important;
            width: 100% !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
          }
          .game-cell {
            width: 20px !important;
            height: 20px !important;
            font-size: 11px !important;
          }
          .controls-hint {
            display: none !important;
          }
          .mobile-controls-bar {
            display: flex !important;
          }
          .desktop-only-log-box {
            display: none !important;
          }
        }
      `}} />

      {/* Mobile Top Header (Visible only on mobile) */}
      <div 
        className="mobile-header"
        style={{
          display: 'none',
          flexDirection: 'column',
          backgroundColor: '#0a0a0a',
          borderBottom: '1px solid #222',
          padding: '8px 12px',
          gap: '4px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <a href="/" style={styles.navLink}>{t.backToHome}</a>
          <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#00e5ff' }}>
            {getClassName(playerStats.class, lang).toUpperCase()} <span style={{ color: isSecretRoom ? '#00e5ff' : '#aaa' }}>({isSecretRoom ? t.secretVaultTitle : `${t.level} ${currentLevel}/${TOTAL_LEVELS}`})</span>
          </span>
          <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <button
              onClick={() => setLang(prev => prev === 'en' ? 'ka' : 'en')}
              className="lang-toggle-btn"
              style={{
                padding: '3px 6px',
                fontSize: '11px',
                backgroundColor: '#111',
                color: '#fff',
                border: '1px solid #444',
                borderRadius: '4px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {lang === 'en' ? '🌐 EN' : '🌐 ქარ'}
            </button>
            <button 
              onClick={() => setGameState('START')} 
              style={{
                padding: '3px 8px',
                fontSize: '11px',
                backgroundColor: '#111',
                color: '#ff1744',
                border: '1px solid #ff1744',
                borderRadius: '4px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {t.restartGame}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#ccc', backgroundColor: '#111', padding: '4px 8px', borderRadius: '4px', flexWrap: 'wrap', gap: '4px' }}>
          <span>{t.hp}: <strong style={{ color: '#4caf50' }}>{playerStats.hp}/{playerStats.maxHp}</strong></span>
          {shieldTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(224, 64, 251, 0.2)', border: '1px solid #e040fb', borderRadius: '4px', padding: '1px 5px', color: '#e040fb', fontWeight: 'bold' }}>
              🍇 {lang === 'en' ? 'Shield' : 'ფარი'}: {shieldTurns} (+8 {t.def})
            </span>
          )}
          {khinkaliTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(255, 145, 0, 0.2)', border: '1px solid #ff9100', borderRadius: '4px', padding: '1px 5px', color: '#ff9100', fontWeight: 'bold' }}>
              🥟 {lang === 'en' ? 'Feast' : 'ხინკალი'}: {khinkaliTurns} (+8 {t.atk} / 2x)
            </span>
          )}
          {saperaviTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(255, 64, 129, 0.2)', border: '1px solid #ff4081', borderRadius: '4px', padding: '1px 5px', color: '#ff4081', fontWeight: 'bold' }}>
              🍷 {lang === 'en' ? 'Supra' : 'სუფრა'}: {saperaviTurns} (65% Crit)
            </span>
          )}
          {arcaneTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(0, 229, 255, 0.2)', border: '1px solid #00e5ff', borderRadius: '4px', padding: '1px 5px', color: '#00e5ff', fontWeight: 'bold' }}>
              📖 {lang === 'en' ? 'Storm' : 'ქარიშხალი'}: {arcaneTurns} (+10 {t.atk})
            </span>
          )}
          {evasionTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(224, 64, 251, 0.2)', border: '1px solid #e040fb', borderRadius: '4px', padding: '1px 5px', color: '#e040fb', fontWeight: 'bold' }}>
              🦊 {lang === 'en' ? 'Fox' : 'მელია'}: {evasionTurns} (Evade+Crit)
            </span>
          )}
          {phalanxTurns > 0 && (
            <span style={{ backgroundColor: 'rgba(255, 215, 0, 0.2)', border: '1px solid #ffd700', borderRadius: '4px', padding: '1px 5px', color: '#ffd700', fontWeight: 'bold' }}>
              🛡️ {lang === 'en' ? 'Phalanx' : 'ფალანგა'}: {phalanxTurns} (+10 {t.def})
            </span>
          )}
          <span>
            {t.score}: <strong style={{ color: '#ffd700' }}>{score}</strong>
            {highScores.allTimeHighScore > 0 && (
              <span style={{ color: '#888', fontSize: '10px', marginLeft: '4px' }}>
                ({t.bestLabel}: {highScores.allTimeHighScore})
              </span>
            )}
          </span>
          <span>{t.level}: <strong>{currentLevel}</strong></span>
        </div>

        {log.length > 0 && (
          <div style={{ fontSize: '11px', color: '#00e5ff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', backgroundColor: '#050505', padding: '3px 6px', borderRadius: '3px', border: '1px solid #1a1a1a' }}>
            ▶ {log[0]}
          </div>
        )}
      </div>

      {/* Desktop Sidebar (Hidden on mobile) */}
      <div className="desktop-only-sidebar" style={styles.sidebar}>
        <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <a href="/" style={styles.navLink}>
            {t.backToHome}
          </a>
          <button
            onClick={() => setLang(prev => prev === 'en' ? 'ka' : 'en')}
            className="lang-toggle-btn"
            style={{
              padding: '3px 8px',
              fontSize: '11px',
              backgroundColor: '#111',
              color: '#fff',
              border: '1px solid #444',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {lang === 'en' ? '🌐 EN' : '🌐 ქარ'}
          </button>
        </div>
        <h2 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', color: '#00e5ff' }}>
          {getClassName(playerStats.class, lang)}
        </h2>
        <p style={{ margin: '2px 0', fontSize: '13px' }}>
          {t.level}: <strong style={{ color: isSecretRoom ? '#00e5ff' : '#fff' }}>{isSecretRoom ? t.secretVaultTitle : `${currentLevel} / ${TOTAL_LEVELS}`}</strong>
        </p>
        <p style={{ margin: '2px 0', fontSize: '13px' }}>
          {t.hp}: <strong>{playerStats.hp} / {playerStats.maxHp}</strong>
        </p>
        <p style={{ margin: '2px 0', fontSize: '13px' }}>
          {t.atk}: <strong>{playerStats.atk}</strong>
          {khinkaliTurns > 0 && (
            <span style={{ marginLeft: '4px', color: '#ff9100', fontWeight: 'bold' }}>
              (+8 🥟)
            </span>
          )}
          {arcaneTurns > 0 && (
            <span style={{ marginLeft: '4px', color: '#00e5ff', fontWeight: 'bold' }}>
              (+10 📖)
            </span>
          )}{' '}
          | {t.def}: <strong>{playerStats.def}</strong>
          {shieldTurns > 0 && (
            <span style={{ marginLeft: '4px', color: '#e040fb', fontWeight: 'bold' }}>
              (+8 🍇)
            </span>
          )}
          {phalanxTurns > 0 && (
            <span style={{ marginLeft: '4px', color: '#ffd700', fontWeight: 'bold' }}>
              (+10 🛡️)
            </span>
          )}
          {saperaviTurns > 0 && (
            <span style={{ marginLeft: '4px', color: '#ff4081', fontWeight: 'bold' }}>
              (-2 🍷)
            </span>
          )}
        </p>
        {shieldTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(224, 64, 251, 0.15)',
            border: '1px solid #e040fb',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#e040fb',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            🍇 {lang === 'en' ? `Churchkhela Shield: ${shieldTurns} turns (+8 DEF)` : `ჩურჩხელის ფარი: ${shieldTurns} სვლა (+8 DEF)`}
          </div>
        )}
        {khinkaliTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(255, 145, 0, 0.15)',
            border: '1px solid #ff9100',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#ff9100',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            🥟 {lang === 'en' ? `Khinkali Feast: ${khinkaliTurns} turns (+8 ATK & 2x Shot)` : `ხინკლის წვეულება: ${khinkaliTurns} სვლა (+8 ATK და 2x სროლა)`}
          </div>
        )}
        {saperaviTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(255, 64, 129, 0.15)',
            border: '1px solid #ff4081',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#ff4081',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            🍷 {lang === 'en' ? `Supra Boost: ${saperaviTurns} turns (65% 2x Crit, -2 DEF)` : `სუფრის ძალა: ${saperaviTurns} სვლა (65% 2x კრიტი, -2 DEF)`}
          </div>
        )}
        {arcaneTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(0, 229, 255, 0.15)',
            border: '1px solid #00e5ff',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#00e5ff',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            📖 {lang === 'en' ? `Chapter Storm: ${arcaneTurns} turns (+10 ATK)` : `თავების ქარიშხალი: ${arcaneTurns} სვლა (+10 ATK)`}
          </div>
        )}
        {evasionTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(224, 64, 251, 0.15)',
            border: '1px solid #e040fb',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#e040fb',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            🦊 {lang === 'en' ? `Fox Dash: ${evasionTurns} turns (Evade & 100% Crit)` : `მელიის ნახტომი: ${evasionTurns} სვლა (აცილება და 100% კრიტი)`}
          </div>
        )}
        {phalanxTurns > 0 && (
          <div style={{
            backgroundColor: 'rgba(255, 215, 0, 0.15)',
            border: '1px solid #ffd700',
            borderRadius: '4px',
            padding: '3px 6px',
            margin: '3px 0',
            color: '#ffd700',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            🛡️ {lang === 'en' ? `Khevsurian Phalanx: ${phalanxTurns} turns (+10 DEF)` : `ხევსურული ფალანგა: ${phalanxTurns} სვლა (+10 DEF)`}
          </div>
        )}
        <p style={{ margin: '2px 0', fontSize: '13px' }}>
          {t.weapon}: <strong>{weaponName}</strong> ({t.range}: {t.infinity})
        </p>
        <p style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #333', margin: '6px 0 2px 0', fontSize: '13px' }}>
          {t.score}: <strong style={{ color: '#ffd700', fontSize: '1.2rem' }}>{score}</strong>
          {highScores.allTimeHighScore > 0 && (
            <span style={{ fontSize: '11px', color: '#888', marginLeft: '8px' }}>
              ({t.bestLabel}: <strong style={{ color: score >= highScores.allTimeHighScore ? '#ffd700' : '#aaa' }}>{highScores.allTimeHighScore}</strong>)
            </span>
          )}
        </p>
        <p style={{ fontSize: '12px', color: '#aaa', margin: '2px 0 4px 0' }}>
          {t.goldPieces}: <strong style={{ color: '#ffd700' }}>{goldCollected}</strong> (+{goldCollected * 10} pts) <br />
          {t.monstersKilledSidebar}: <strong style={{ color: '#ff1744' }}>{monstersKilled}</strong> (+{monstersKilled * 20} pts)
        </p>

        <p className="controls-hint" style={{ fontSize: '11px', color: '#666', margin: '4px 0 8px 0', fontFamily: GEORGIAN_MONO_FONT }}>
          {t.controlsHint}
        </p>
        
        {/* Buttons Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', marginTop: '2px' }}>
          <button
            onClick={triggerClassUltimate}
            disabled={isUltimateDisabled}
            className="bebia-ultimate-btn"
            style={{
              padding: '8px 12px',
              fontSize: '13px',
              backgroundColor: ultimateUI.isActive ? '#ff1744' : '#111',
              color: ultimateUI.isActive ? '#fff' : ultimateUI.color,
              border: `2px solid ${ultimateUI.color}`,
              borderRadius: '6px',
              cursor: isUltimateDisabled ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              width: '100%',
              textAlign: 'center',
              boxShadow: `0 0 10px ${ultimateUI.glow}`,
              animation: isUltimateDisabled ? 'none' : 'pulsate 2s infinite',
              opacity: (!ultimateUI.canUse || isBossIntro || ultimateCharges === 0) ? 0.45 : 1,
              transition: 'all 0.3s ease',
              fontFamily: GEORGIAN_MONO_FONT,
              margin: 0,
            }}
          >
            {ultimateUI.label}
          </button>

          {playerClass === 'Fighter' && (
            <button
              onClick={toggleSopoWinsAudio}
              style={{
                padding: '7px 10px',
                fontSize: '12px',
                backgroundColor: isSopoAudioPlaying ? '#ffd700' : '#111',
                color: isSopoAudioPlaying ? '#000' : '#ffd700',
                border: '2px solid #ffd700',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                width: '100%',
                textAlign: 'center',
                boxShadow: isSopoAudioPlaying ? '0 0 12px rgba(255,215,0,0.6)' : '0 0 8px rgba(255,215,0,0.2)',
                transition: 'all 0.3s ease',
                fontFamily: GEORGIAN_MONO_FONT,
                margin: 0,
              }}
            >
              {isSopoAudioPlaying 
                ? (lang === 'en' ? '⏸️ Pause Sopo Song' : '⏸️ შეჩერება') 
                : (lang === 'en' ? '👑 Play Sopo Wins' : '👑 ჩართე სოფოს სიმღერა')}
            </button>
          )}

          <button 
            onClick={() => setGameState('START')} 
            style={styles.restartBtn}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#ff1744'; e.currentTarget.style.color = '#000'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#111'; e.currentTarget.style.color = '#fff'; }}
          >
            {t.restartGameSidebar}
          </button>
        </div>
      </div>

      <div 
        className={`grid-container ${isBossIntro ? 'boss-intro-grid' : isBebiaActive ? 'bebia-crashing-grid' : isSopoActive ? 'sopo-loving-grid' : ''}`} 
        style={{
          ...styles.gridContainer,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Scroll Objective Banner */}
        <div 
          className="scroll-banner"
          style={{
            background: isSecretRoom 
              ? 'linear-gradient(to right, rgba(0, 229, 255, 0.2), rgba(224, 64, 251, 0.25), rgba(0, 229, 255, 0.2))' 
              : 'linear-gradient(to right, #f4e2bb, #fff8e7, #f4e2bb)',
            color: isSecretRoom ? '#00e5ff' : '#3e2723',
            border: isSecretRoom ? '2px solid #00e5ff' : '2px solid #8d6e63',
            borderRadius: '4px',
            padding: '6px 14px',
            marginBottom: '8px',
            boxShadow: isSecretRoom 
              ? '0 4px 14px rgba(0,229,255,0.35), inset 0 0 10px rgba(224,64,251,0.25)' 
              : '0 4px 10px rgba(0,0,0,0.6), inset 0 0 10px rgba(141,110,99,0.3)',
            textAlign: 'center',
            fontWeight: 'bold',
            fontSize: '13px',
            letterSpacing: '0.5px',
            fontFamily: GEORGIAN_MONO_FONT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            width: '90%',
            maxWidth: '460px',
            textTransform: 'uppercase',
            borderLeftWidth: '10px',
            borderRightWidth: '10px',
            userSelect: 'none',
          }}
        >
          <span style={{ fontSize: '15px' }}>{isSecretRoom ? '🌀' : '📜'}</span>
          <span>{isSecretRoom ? t.secretVaultObjective : getLevelObjective(currentLevel, lang)}</span>
          <span style={{ fontSize: '15px' }}>{isSecretRoom ? '🌀' : '📜'}</span>
        </div>

        {/* Boss Health Bar Banner (Level 5) */}
        {currentLevel === TOTAL_LEVELS && (() => {
          const boss = enemies.find(e => e.isBoss);
          if (!boss) {
            return (
              <div
                style={{
                  background: 'rgba(76, 175, 80, 0.15)',
                  border: '1px solid #4caf50',
                  borderRadius: '6px',
                  padding: '6px 14px',
                  marginBottom: '14px',
                  color: '#4caf50',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  fontFamily: GEORGIAN_MONO_FONT,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 0 15px rgba(76, 175, 80, 0.3)'
                }}
              >
                <span>✨</span>
                <span>{lang === 'en' ? '🏆 BOSS DEFEATED — EXIT PORTAL UNLOCKED!' : '🏆 ბოსი დამარცხებულია — პორტალი ღიაა!'}</span>
                <span>✨</span>
              </div>
            );
          }

          const hpPct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));

          return (
            <div
              style={{
                width: '90%',
                maxWidth: '460px',
                background: 'rgba(20, 0, 0, 0.85)',
                border: '2px solid #ff1744',
                borderRadius: '8px',
                padding: '8px 12px',
                marginBottom: '14px',
                boxShadow: '0 0 20px rgba(255, 23, 68, 0.4), inset 0 0 10px rgba(255, 23, 68, 0.2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontFamily: GEORGIAN_MONO_FONT,
                userSelect: 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', color: '#ff5252' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '15px' }}>👹</span>
                  <span>{lang === 'en' ? 'VAULT WARLORD' : 'ვაულტის მბრძანებელი'}</span>
                </span>
                <span style={{ color: '#fff' }}>{boss.hp} / {boss.maxHp} HP</span>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#330000', borderRadius: '5px', overflow: 'hidden', border: '1px solid #ff1744' }}>
                <div
                  style={{
                    width: `${hpPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #ff1744, #ff5252, #ffd700)',
                    transition: 'width 0.25s ease-out'
                  }}
                />
              </div>
            </div>
          );
        })()}

        {activeClassOverlay !== 'NONE' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 180,
              background:
                activeClassOverlay === 'CAMERA_FLASH'
                  ? 'radial-gradient(circle, rgba(255, 255, 245, 0.85) 0%, rgba(255, 238, 88, 0.45) 70%, rgba(255, 255, 255, 0.2) 100%)'
                  : activeClassOverlay === 'CHAPTER_STORM'
                  ? 'radial-gradient(circle, rgba(0, 229, 255, 0.28) 0%, rgba(124, 77, 255, 0.18) 100%)'
                  : activeClassOverlay === 'FOX_DASH'
                  ? 'radial-gradient(circle, rgba(224, 64, 251, 0.28) 0%, rgba(18, 0, 28, 0.2) 100%)'
                  : 'radial-gradient(circle, rgba(255, 215, 0, 0.32) 0%, rgba(255, 145, 0, 0.16) 100%)',
              transition: 'opacity 0.25s ease-out',
            }}
          />
        )}

        {(isBebiaActive || isSopoActive) && (
          <>
            <div className={isBebiaActive ? "bebia-overlay-flash" : "sopo-overlay-flash"} />
            {ultimatePhase === 'FLAG' && (
              isBebiaActive ? (
                <div className="bebia-flag-container">
                  <svg viewBox="0 0 300 200" style={{ width: '100%', height: '100%', objectFit: 'contain' }}>
                    <rect width="300" height="200" fill="#ffffff" rx="10" />
                    <path d="M135 0h30v200h-30zM0 85h300v30H0z" fill="#ff0000" />
                    <path d="M65 42 c1.5,3.5 1.5,5.5 5,5.5 c3.5,0 3.5,1.5 3.5,3.5 c0,2 0,3.5 -3.5,3.5 c-3.5,0 -3.5,2 -5,5.5 c-1.5,-3.5 -1.5,-5.5 -5,-5.5 c-3.5,0 -3.5,-1.5 -3.5,-3.5 c0,-2 0,-3.5 3.5,-3.5 c3.5,0 3.5,-2 5,-5.5 z" fill="#ff0000" />
                    <path d="M235 42 c1.5,3.5 1.5,5.5 5,5.5 c3.5,0 3.5,1.5 3.5,3.5 c0,2 0,3.5 -3.5,3.5 c-3.5,0 -3.5,2 -5,5.5 c-1.5,-3.5 -1.5,-5.5 -5,-5.5 c-3.5,0 -3.5,-1.5 -3.5,-3.5 c0,-2 0,-3.5 3.5,-3.5 c3.5,0 3.5,-2 5,-5.5 z" fill="#ff0000" />
                    <path d="M65 158 c1.5,3.5 1.5,5.5 5,5.5 c3.5,0 3.5,1.5 3.5,3.5 c0,2 0,3.5 -3.5,3.5 c-3.5,0 -3.5,2 -5,5.5 c-1.5,-3.5 -1.5,-5.5 -5,-5.5 c-3.5,0 -3.5,-1.5 -3.5,-3.5 c0,-2 0,-3.5 3.5,-3.5 c3.5,0 3.5,-2 5,-5.5 z" fill="#ff0000" />
                    <path d="M235 158 c1.5,3.5 1.5,5.5 5,5.5 c3.5,0 3.5,1.5 3.5,3.5 c0,2 0,3.5 -3.5,3.5 c-3.5,0 -3.5,2 -5,5.5 c-1.5,-3.5 -1.5,-5.5 -5,-5.5 c-3.5,0 -3.5,-1.5 -3.5,-3.5 c0,-2 0,-3.5 3.5,-3.5 c3.5,0 3.5,-2 5,-5.5 z" fill="#ff0000" />
                  </svg>
                </div>
              ) : (
                <div className="sopo-proposal-container">
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: 'rgba(20, 5, 18, 0.94)',
                      border: '3px solid #ff69b4',
                      borderRadius: '16px',
                      padding: '16px',
                      boxShadow: '0 0 35px rgba(255, 105, 180, 0.75), 0 0 70px rgba(255, 215, 0, 0.4)',
                      maxWidth: '580px',
                      width: '92%',
                      pointerEvents: 'auto',
                    }}
                  >
                    {/* Header Banner */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        marginBottom: '12px',
                        color: '#ff69b4',
                        fontWeight: 'bold',
                        fontSize: '15px',
                        fontFamily: GEORGIAN_MONO_FONT,
                        textAlign: 'center',
                        textShadow: '0 0 12px rgba(255, 105, 180, 0.8)',
                        width: '100%',
                      }}
                    >
                      <span style={{ fontSize: '20px' }}>👑</span>
                      <span style={{ fontSize: '18px' }}>💖</span>
                      <span>{t.sopoProclamation}</span>
                      <span style={{ fontSize: '18px' }}>💍</span>
                      <span style={{ fontSize: '20px' }}>🤵🏻‍♂️</span>
                    </div>

                    {/* Proposal Video Player */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        backgroundColor: '#000',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.9), inset 0 0 10px rgba(255, 105, 180, 0.3)',
                        aspectRatio: '16 / 9',
                      }}
                    >
                      <video
                        ref={proposalVideoRef}
                        src="/video/proposal.mp4"
                        autoPlay
                        playsInline
                        onEnded={dismissSopoProposal}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          display: 'block',
                        }}
                      />
                    </div>

                    {/* Footer Controls & Subtitle */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%',
                        marginTop: '12px',
                        padding: '0 4px',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#ffb6c1',
                          fontFamily: GEORGIAN_MONO_FONT,
                          opacity: 0.9,
                          lineHeight: '1.4',
                        }}
                      >
                        <div>{t.sopoProclamationSubtitle1}</div>
                        <div style={{ fontSize: '10px', color: '#ff80bf', opacity: 0.75 }}>{t.sopoProclamationSubtitle2}</div>
                      </div>

                      <button
                        onClick={dismissSopoProposal}
                        style={{
                          background: 'linear-gradient(135deg, rgba(255, 105, 180, 0.4), rgba(255, 20, 147, 0.7))',
                          border: '1.5px solid #ff69b4',
                          color: '#fff',
                          borderRadius: '20px',
                          padding: '7px 16px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontFamily: GEORGIAN_MONO_FONT,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 0 12px rgba(255, 105, 180, 0.6)',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 0 18px rgba(255, 105, 180, 0.9)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 0 12px rgba(255, 105, 180, 0.6)';
                        }}
                      >
                        <span>{lang === 'en' ? 'Skip (Space)' : 'გამოტოვება (Space)'}</span>
                        <span>⏩</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}
          </>
        )}

        {/* Board Auto-Collect Button (Only visible when ALL monsters are dead & (items remain on floor OR player is not next to exit)) */}
        {(() => {
          if (enemies.length > 0) return null;
          const hasItems = grid.some(row => row.some(cell => cell === 'G' || cell === 'B' || cell === 'C' || cell === 'K' || cell === 'V' || cell === 'U'));
          let exitPos: Position | null = null;
          for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
              if (grid[y] && grid[y][x] === 'S') {
                exitPos = { x, y };
                break;
              }
            }
            if (exitPos) break;
          }
          const isNextToExit = exitPos ? (Math.abs(playerPosition.x - exitPos.x) <= 1 && Math.abs(playerPosition.y - exitPos.y) <= 1 && !(playerPosition.x === exitPos.x && playerPosition.y === exitPos.y)) : false;

          if (!hasItems && isNextToExit) return null;

          const buttonLabel = isAutoCollecting 
            ? t.autoCollecting 
            : (hasItems 
                ? (lang === 'en' ? 'ROOM CLEARED — COLLECT ALL ITEMS & GO TO EXIT (C)' : 'ოთახი გაწმენდილია — შეაგროვე ყველაფერი და წადი გასასვლელთან (C)')
                : (lang === 'en' ? 'ROOM CLEARED — GO TO EXIT (C)' : 'ოთახი გაწმენდილია — წადი გასასვლელთან (C)'));

          return (
            <button
              onClick={triggerAutoCollectGold}
              disabled={isAutoCollecting || isAnimating || isBebiaActive || isSopoActive}
              className="board-auto-collect-btn"
              style={{
                background: isAutoCollecting 
                  ? 'linear-gradient(135deg, #ffd700, #ffb300)' 
                  : 'linear-gradient(135deg, rgba(255, 215, 0, 0.25), rgba(255, 179, 0, 0.4))',
                color: isAutoCollecting ? '#000' : '#ffd700',
                border: '2px solid #ffd700',
                borderRadius: '8px',
                padding: '6px 14px',
                marginBottom: '8px',
                boxShadow: '0 0 20px rgba(255, 215, 0, 0.6), inset 0 0 10px rgba(255, 215, 0, 0.25)',
                fontSize: '13px',
                fontWeight: 'bold',
                letterSpacing: '0.5px',
                fontFamily: GEORGIAN_MONO_FONT,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: (isAutoCollecting || isAnimating || isBebiaActive || isSopoActive) ? 'not-allowed' : 'pointer',
                animation: isAutoCollecting ? 'none' : 'pulsate 1.8s infinite ease-in-out',
                transition: 'all 0.2s ease',
                zIndex: 20,
                userSelect: 'none',
                width: '90%',
                maxWidth: '460px',
                boxSizing: 'border-box',
              }}
              onMouseEnter={(e) => {
                if (!isAutoCollecting) {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #ffd700, #ffc107)';
                  e.currentTarget.style.color = '#000';
                  e.currentTarget.style.boxShadow = '0 0 25px rgba(255, 215, 0, 0.9)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isAutoCollecting) {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 215, 0, 0.25), rgba(255, 179, 0, 0.4))';
                  e.currentTarget.style.color = '#ffd700';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.6), inset 0 0 10px rgba(255, 215, 0, 0.25)';
                }
              }}
            >
              <span style={{ fontSize: '16px' }}>💰</span>
              <span>{buttonLabel}</span>
              <span style={{ fontSize: '16px' }}>✨</span>
            </button>
          );
        })()}

        <GameBoard
          grid={grid}
          playerPosition={playerPosition}
          playerClass={playerClass}
          currentLevel={currentLevel}
          shieldTurns={shieldTurns}
          khinkaliTurns={khinkaliTurns}
          saperaviTurns={saperaviTurns}
          arcaneTurns={arcaneTurns}
          evasionTurns={evasionTurns}
          phalanxTurns={phalanxTurns}
          secretsRevealed={secretsRevealed}
          enemies={enemies}
          projectilePath={projectilePath}
          projectileColor={projectileColor}
          explosionPositions={explosionPositions}
          isAnimating={isAnimating}
          isBebiaActive={isBebiaActive}
          isSopoActive={isSopoActive}
          ultimatePhase={ultimatePhase}
          bebiaRunnerPos={bebiaRunnerPos}
          sopoRunnerPos={sopoRunnerPos}
          dominickPosition={dominickPosition}
          bossEntrancePhase={bossEntrancePhase}
          hoveredCell={hoveredCell}
          lang={lang}
          onCellClick={handleCellClick}
          onCellHover={handleCellHover}
          getCellTooltip={getCellTooltip}
          isSecretRoom={isSecretRoom}
        />

        {/* Desktop-only Dungeon Messages under the grid */}
        <div 
          className="desktop-only-log-box" 
          style={{
            width: '100%',
            maxWidth: '500px',
            marginTop: '10px',
            height: '90px',
            overflowY: 'auto',
            fontSize: '13px',
            color: '#ccc',
            border: '1px solid #333',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: '#050505',
            boxSizing: 'border-box',
            fontFamily: GEORGIAN_MONO_FONT,
            textAlign: 'left',
          }}
        >
          {log.map((entry, idx) => (
            <div key={idx} style={styles.logEntry}>
              {entry}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Controls Overlay */}
      <div 
        className="mobile-controls-bar"
        style={{
          display: 'none',
          justifyContent: 'space-around',
          alignItems: 'center',
          width: '100%',
          padding: '12px 10px',
          boxSizing: 'border-box',
          backgroundColor: '#050505',
          borderTop: '1px solid #222',
          position: 'fixed',
          bottom: 0,
          left: 0,
          zIndex: 100,
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <Joystick onMove={handleMove} />
          <span style={{ fontSize: '10px', color: '#666', fontFamily: GEORGIAN_MONO_FONT }}>{t.moveStick}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <button 
            onTouchStart={(e) => { e.preventDefault(); triggerClassUltimate(); }}
            onClick={(e) => { e.preventDefault(); triggerClassUltimate(); }}
            disabled={isUltimateDisabled}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: ultimateUI.isActive ? '#ff1744' : '#111',
              border: `2px solid ${ultimateUI.color}`,
              color: ultimateUI.isActive ? '#fff' : ultimateUI.color,
              fontSize: '11px',
              fontWeight: 'bold',
              boxShadow: ultimateUI.isActive ? '0 0 15px #ff1744' : `0 0 8px ${ultimateUI.glow}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              touchAction: 'none',
              userSelect: 'none',
              cursor: isUltimateDisabled ? 'not-allowed' : 'pointer',
              fontFamily: GEORGIAN_MONO_FONT,
              opacity: (!ultimateUI.canUse || isBossIntro || ultimateCharges === 0) ? 0.45 : 1,
              animation: isUltimateDisabled ? 'none' : 'pulsate 2s infinite',
            }}
          >
            {`${ultimateUI.mobileIcon} (x${ultimateCharges})`}
          </button>
          <span style={{ fontSize: '10px', color: '#666', fontFamily: GEORGIAN_MONO_FONT }}>{playerClass === 'Fighter' ? 'Sopo' : getClassName(playerClass, lang)}</span>
        </div>

        {playerClass === 'Fighter' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <button 
              onTouchStart={(e) => { e.preventDefault(); toggleSopoWinsAudio(); }}
              onClick={(e) => { e.preventDefault(); toggleSopoWinsAudio(); }}
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: isSopoAudioPlaying ? '#ffd700' : '#111',
                border: '2px solid #ffd700',
                color: isSopoAudioPlaying ? '#000' : '#ffd700',
                fontSize: '12px',
                fontWeight: 'bold',
                boxShadow: isSopoAudioPlaying ? '0 0 15px #ffd700' : '0 0 8px rgba(255,215,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                touchAction: 'none',
                userSelect: 'none',
                cursor: 'pointer',
                fontFamily: GEORGIAN_MONO_FONT,
              }}
            >
              {isSopoAudioPlaying ? '⏸️' : '👑'}
            </button>
            <span style={{ fontSize: '10px', color: '#666', fontFamily: GEORGIAN_MONO_FONT }}>{isSopoAudioPlaying ? (lang === 'en' ? 'Pause' : 'შეჩერება') : (lang === 'en' ? 'Play Sopo' : 'სოფო')}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <button 
            onTouchStart={(e) => { e.preventDefault(); fireAtNearest(); }}
            onClick={(e) => { e.preventDefault(); fireAtNearest(); }}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: '#ff1744',
              border: '2px solid #ff5252',
              color: '#000',
              fontSize: '15px',
              fontWeight: 'bold',
              boxShadow: '0 0 12px rgba(255,23,68,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              touchAction: 'none',
              userSelect: 'none',
              cursor: 'pointer',
              fontFamily: GEORGIAN_MONO_FONT,
            }}
          >
            {t.fire}
          </button>
          <span style={{ fontSize: '10px', color: '#666', fontFamily: GEORGIAN_MONO_FONT }}>{t.shootNearest}</span>
        </div>
      </div>
    </div>
  );
}

// --- JOYSTICK COMPONENT FOR MOBILE ---
interface JoystickProps {
  onMove: (dx: number, dy: number) => void;
}

function Joystick({ onMove }: JoystickProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const activeDirection = React.useRef<{ x: number; y: number } | null>(null);
  const moveInterval = React.useRef<any>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    handleTouchMove(e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const touch = e.touches[0];

    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = 30; // max knob travel

    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }

    setKnobPos({ x: dx, y: dy });

    if (distance > 12) {
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      let dirX = 0;
      let dirY = 0;

      if (angle >= -22.5 && angle < 22.5) {
        dirX = 1;
      } else if (angle >= 22.5 && angle < 67.5) {
        dirX = 1;
        dirY = 1;
      } else if (angle >= 67.5 && angle < 112.5) {
        dirY = 1;
      } else if (angle >= 112.5 && angle < 157.5) {
        dirX = -1;
        dirY = 1;
      } else if (angle >= -67.5 && angle < -22.5) {
        dirX = 1;
        dirY = -1;
      } else if (angle >= -112.5 && angle < -67.5) {
        dirY = -1;
      } else if (angle >= -157.5 && angle < -112.5) {
        dirX = -1;
        dirY = -1;
      } else {
        dirX = -1;
      }

      if (!activeDirection.current || activeDirection.current.x !== dirX || activeDirection.current.y !== dirY) {
        activeDirection.current = { x: dirX, y: dirY };
        onMove(dirX, dirY);

        if (moveInterval.current) clearInterval(moveInterval.current);
        moveInterval.current = setInterval(() => {
          if (activeDirection.current) {
            onMove(activeDirection.current.x, activeDirection.current.y);
          }
        }, 220);
      }
    } else {
      activeDirection.current = null;
      if (moveInterval.current) {
        clearInterval(moveInterval.current);
        moveInterval.current = null;
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setKnobPos({ x: 0, y: 0 });
    activeDirection.current = null;
    if (moveInterval.current) {
      clearInterval(moveInterval.current);
      moveInterval.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (moveInterval.current) clearInterval(moveInterval.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        border: '2px solid rgba(255, 255, 255, 0.15)',
        position: 'relative',
        touchAction: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#00e5ff',
          boxShadow: '0 0 8px #00e5ff',
          transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          transition: isDragging ? 'none' : 'transform 0.1s ease',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

// --- MINIMAL INLINE CSS-IN-JS ---
const styles = {
  container: {
    display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center',
    height: '100vh', backgroundColor: '#050505', color: '#fff', fontFamily: GEORGIAN_MONO_FONT
  },
  title: { fontSize: '3rem', letterSpacing: '4px', margin: '0 0 10px 0', fontFamily: GEORGIAN_MONO_FONT },
  subtitle: { fontSize: '1.2rem', color: '#aaa', marginBottom: '30px', textAlign: 'center' as const, fontFamily: GEORGIAN_MONO_FONT },
  selectionZone: { display: 'flex', gap: '20px', flexWrap: 'wrap' as const, justifyContent: 'center' as const },
  btn: {
    padding: '15px 25px', fontSize: '1rem', backgroundColor: '#111', color: '#fff',
    border: '1px solid #444', cursor: 'pointer', fontFamily: GEORGIAN_MONO_FONT, borderRadius: '4px'
  },
  gameView: {
    display: 'flex',
    height: '100vh',
    maxHeight: '100vh',
    overflow: 'hidden',
    backgroundColor: '#0a0a0a',
    color: '#fff',
    fontFamily: GEORGIAN_MONO_FONT
  },
  sidebar: {
    width: '300px',
    minWidth: '270px',
    padding: '12px 14px',
    borderRight: '1px solid #333',
    display: 'flex',
    flexDirection: 'column' as const,
    fontFamily: GEORGIAN_MONO_FONT,
    boxSizing: 'border-box' as const,
    height: '100vh',
    maxHeight: '100vh',
    overflowY: 'auto' as const,
    overflowX: 'hidden' as const,
    flexShrink: 0
  },
  gridContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#020202',
    height: '100vh',
    maxHeight: '100vh',
    overflowY: 'auto' as const,
    overflowX: 'hidden' as const,
    boxSizing: 'border-box' as const,
    padding: '10px 0'
  },
  row: { display: 'flex' },
  cell: {
    width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '22px', fontWeight: 'bold' as const, border: '1px solid #111', transition: 'background-color 0.1s ease',
    position: 'relative' as const, fontFamily: GEORGIAN_MONO_FONT
  },
  logBox: { flex: 1, overflowY: 'auto' as const, fontSize: '13px', color: '#ccc', fontFamily: GEORGIAN_MONO_FONT },
  logEntry: { marginBottom: '8px', borderBottom: '1px solid #151515', paddingBottom: '4px' },
  controlsHint: { fontSize: '11px', color: '#666', fontFamily: GEORGIAN_MONO_FONT },
  backLinkAbsolute: { position: 'absolute' as const, top: '20px', left: '20px' },
  navLink: { color: '#00e5ff', textDecoration: 'none', fontSize: '14px', fontWeight: 'bold' as const, fontFamily: GEORGIAN_MONO_FONT },
  restartBtn: {
    padding: '6px 10px',
    fontSize: '11px',
    backgroundColor: '#111',
    color: '#fff',
    border: '1px solid #ff1744',
    cursor: 'pointer',
    fontFamily: GEORGIAN_MONO_FONT,
    borderRadius: '4px',
    marginTop: '0px',
    width: '100%',
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    transition: 'background-color 0.2s ease',
  },
  langBtn: {
    position: 'absolute' as const,
    top: '20px',
    right: '20px',
    padding: '8px 12px',
    fontSize: '14px',
    backgroundColor: '#111',
    color: '#fff',
    border: '1px solid #444',
    cursor: 'pointer',
    fontFamily: GEORGIAN_MONO_FONT,
    borderRadius: '4px',
    zIndex: 1000,
    fontWeight: 'bold' as const,
    transition: 'all 0.2s ease',
  }
};

// --- MEMOIZED BOARD & CELL COMPONENTS ---

interface CellTooltipInfo {
  title: string;
  subtitle: string;
  stats: string;
  extra?: string;
  accent: string;
}

interface GameCellProps {
  x: number;
  y: number;
  cell: string;
  isPlayer: boolean;
  playerClass: CharacterClass;
  isAnimating: boolean;
  shieldActive: boolean;
  khinkaliActive: boolean;
  saperaviActive: boolean;
  arcaneActive: boolean;
  evasionActive: boolean;
  phalanxActive: boolean;
  secretsRevealed: boolean;
  enemyId?: string;
  enemyIsBoss?: boolean;
  enemyStunTurns?: number;
  bossEntrancePhase: 'NONE' | 'SUMMONING' | 'METEOR_SLAM' | 'ROAR';
  isBossSurrounding: boolean;
  isRunner: boolean;
  isSopoRunner: boolean;
  isDominick: boolean;
  ultimatePhase: 'NONE' | 'FRIGHTENED' | 'PROPOSING' | 'VANQUISHING' | 'CHASING' | 'FLAG';
  currentLevel: number;
  lang: Language;
  inPath: boolean;
  projectileArrow?: string;
  projectileColor?: string;
  isExplosion: boolean;
  isHovered: boolean;
  tooltipInfo: CellTooltipInfo | null;
  isBossAlive: boolean;
  isSecretRoom: boolean;
}

const GameCell = React.memo(function GameCell({
  x,
  y,
  cell,
  isPlayer,
  playerClass,
  isAnimating,
  shieldActive,
  khinkaliActive,
  saperaviActive,
  arcaneActive,
  evasionActive,
  phalanxActive,
  secretsRevealed,
  enemyId,
  enemyIsBoss,
  enemyStunTurns,
  bossEntrancePhase,
  isBossSurrounding,
  isRunner,
  isSopoRunner,
  isDominick,
  ultimatePhase,
  currentLevel,
  lang,
  inPath,
  projectileArrow,
  projectileColor,
  isExplosion,
  isHovered,
  tooltipInfo,
  isBossAlive,
  isSecretRoom,
}: GameCellProps) {
  let glyph: React.ReactNode = cell;
  let color = '#444';
  let cursor = 'default';
  let bg = cell === '#' ? '#222' : '#0a0a0a';

  if (isRunner) {
    glyph = '🇬🇪';
    color = '#ffd700';
  } else if (isSopoRunner) {
    glyph = ultimatePhase === 'PROPOSING' ? '👸' : '💍';
    color = '#ff69b4';
  } else if (isDominick) {
    glyph = '🤵🏻‍♂️';
    color = '#00e5ff';
  } else if (isPlayer) {
    if (ultimatePhase === 'CHASING' || ultimatePhase === 'PROPOSING' || ultimatePhase === 'VANQUISHING' || ultimatePhase === 'FLAG') {
      glyph = '.';
      color = '#222';
    } else {
      if (playerClass === 'Rene') {
        glyph = isAnimating ? '🗡️' : '🦊';
      } else if (playerClass === 'Sandro') {
        glyph = isAnimating ? '🪓' : '🛡️';
      } else if (playerClass === 'Bebia') {
        glyph = '🇬🇪';
      } else if (playerClass === 'Fighter') {
        glyph = '👑';
      } else if (playerClass === 'Mage') {
        glyph = '📖';
      } else if (playerClass === 'Rogue') {
        glyph = '📸';
      } else {
        glyph = '@';
      }
      color = '#00e5ff';
    }
  } else if (enemyId) {
    if (enemyIsBoss) {
      if (bossEntrancePhase === 'SUMMONING') {
        glyph = <span className="boss-summon-portal" title="Summoning Rift">🌀</span>;
        color = '#e040fb';
        bg = 'radial-gradient(circle, rgba(156, 39, 176, 0.75) 0%, rgba(20, 0, 30, 0.95) 100%)';
      } else if (bossEntrancePhase === 'METEOR_SLAM') {
        glyph = <span className="boss-meteor-slam" title="Vault Warlord">👹</span>;
        color = '#ff1744';
        bg = 'radial-gradient(circle, rgba(255, 23, 68, 0.9) 0%, rgba(50, 0, 10, 0.95) 100%)';
      } else if (bossEntrancePhase === 'ROAR') {
        glyph = (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
            <span className="boss-roar-sprite">👹</span>
            <span className="boss-roar-banner">{lang === 'en' ? '⚔️ ROAAAR! ⚔️' : '⚔️ ღრიალი! ⚔️'}</span>
          </div>
        );
        color = '#ffd700';
        bg = 'radial-gradient(circle, rgba(255, 23, 68, 0.7) 0%, rgba(30, 0, 5, 0.95) 100%)';
      } else {
        // Normal combat state
        if (playerClass === 'Fighter') {
          if (ultimatePhase === 'FRIGHTENED' || ultimatePhase === 'PROPOSING') {
            glyph = '😍';
            color = '#ff69b4';
          } else if (ultimatePhase === 'VANQUISHING') {
            glyph = '🧎';
            color = '#ff69b4';
          } else {
            glyph = <span className="boss-combat-sprite">👹</span>;
            color = '#ff0055';
          }
        } else {
          glyph = ultimatePhase === 'FRIGHTENED' ? '😱' : <span className="boss-combat-sprite">👹</span>;
          color = ultimatePhase === 'FRIGHTENED' ? '#ffea00' : '#ff0055';
        }
        bg = 'rgba(255, 0, 85, 0.22)';
      }
      cursor = 'pointer';
    } else {
      // Non-boss regular enemies
      if (playerClass === 'Fighter') {
        if (ultimatePhase === 'FRIGHTENED' || ultimatePhase === 'PROPOSING') {
          glyph = '😍';
          color = '#ff69b4';
        } else if (ultimatePhase === 'VANQUISHING') {
          glyph = '🧎';
          color = '#ff69b4';
        } else {
          glyph = getEnemyGlyph(currentLevel, enemyId, false);
          color = '#ff1744';
        }
      } else {
        glyph = ultimatePhase === 'FRIGHTENED' ? '😱' : getEnemyGlyph(currentLevel, enemyId, false);
        color = ultimatePhase === 'FRIGHTENED' ? '#ffea00' : '#ff1744';
      }
      cursor = 'pointer';
    }
  } else if (cell === 'S') {
    if (isSecretRoom) {
      glyph = <span className="secret-portal-sprite" style={{ color: '#00e5ff', display: 'inline-block' }}>🌀</span>;
      color = '#00e5ff';
      cursor = 'pointer';
      bg = 'radial-gradient(circle, rgba(0, 229, 255, 0.35) 0%, rgba(0, 20, 40, 0.95) 100%)';
    } else if (currentLevel === TOTAL_LEVELS && isBossAlive) {
      glyph = '🔒';
      color = '#ff1744';
    } else if (currentLevel === TOTAL_LEVELS) {
      glyph = '🏆';
      color = '#ffd700';
    } else {
      glyph = 'S';
      color = '#ffea00';
    }
  } else if (cell === 'R') {
    glyph = <span className="secret-portal-sprite" style={{ color: '#e040fb', display: 'inline-block' }}>🌀</span>;
    color = '#e040fb';
    cursor = 'pointer';
    bg = 'radial-gradient(circle, rgba(224, 64, 251, 0.35) 0%, rgba(30, 0, 40, 0.95) 100%)';
  } else if (cell === 'G') {
    glyph = playerClass === 'Fighter' ? '❤️' : '*';
    color = playerClass === 'Fighter' ? '#ff1744' : '#ffd700';
  } else if (cell === 'B') {
    glyph = '🍾';
    color = '#00e5ff';
    cursor = 'pointer';
    bg = 'rgba(0, 229, 255, 0.12)';
  } else if (cell === 'C') {
    glyph = '🍇';
    color = '#e040fb';
    cursor = 'pointer';
    bg = 'rgba(224, 64, 251, 0.12)';
  } else if (cell === 'K') {
    glyph = '🥟';
    color = '#ff9100';
    cursor = 'pointer';
    bg = 'rgba(255, 145, 0, 0.16)';
  } else if (cell === 'V') {
    glyph = '🍷';
    color = '#ff4081';
    cursor = 'pointer';
    bg = 'rgba(213, 0, 87, 0.18)';
  } else if (cell === 'U') {
    glyph = playerClass === 'Fighter' ? '💍' : playerClass === 'Rogue' ? '📸' : playerClass === 'Mage' ? '📖' : playerClass === 'Rene' ? '🦊' : playerClass === 'Sandro' ? '🛡️' : '🇬🇪';
    color = '#ffd700';
    cursor = 'pointer';
    bg = 'rgba(255, 215, 0, 0.18)';
  } else if (cell === 'W') {
    glyph = <span className="cracked-wall-sprite">🧱</span>;
    color = '#ffb74d';
    cursor = 'pointer';
    bg = secretsRevealed
      ? 'radial-gradient(circle, rgba(255, 238, 88, 0.55) 0%, rgba(255, 145, 0, 0.35) 100%)'
      : 'radial-gradient(circle, rgba(255, 183, 77, 0.25) 0%, rgba(30, 20, 10, 0.95) 100%)';
  } else if (cell === '#') {
    color = '#888';
  } else {
    color = '#222';
  }

  // Surrounding cells effect during boss entrance animation
  if (!enemyId && isBossSurrounding) {
    if (bossEntrancePhase === 'SUMMONING') {
      bg = 'rgba(186, 104, 200, 0.25)';
    } else if (bossEntrancePhase === 'METEOR_SLAM') {
      bg = 'rgba(255, 23, 68, 0.5)';
    } else if (bossEntrancePhase === 'ROAR') {
      bg = 'rgba(255, 152, 0, 0.25)';
    }
  }

  if (inPath && !enemyId) {
    glyph = projectileArrow || '→';
    color = projectileColor || '#00e5ff';
    bg = (projectileColor || '#00e5ff') + '22';
  }

  if (isExplosion) {
    glyph = playerClass === 'Fighter' ? '💖' : '💥';
    color = playerClass === 'Fighter' ? '#ff69b4' : '#ff1744';
  }

  const playerBuffStyle: React.CSSProperties | undefined = isPlayer
    ? (evasionActive
        ? {
            boxShadow: '0 0 12px 3px rgba(224, 64, 251, 0.95)',
            border: '1px solid #e040fb',
            borderRadius: '3px',
          }
        : phalanxActive
        ? {
            boxShadow: '0 0 12px 3px rgba(255, 215, 0, 0.95)',
            border: '1px solid #ffd700',
            borderRadius: '3px',
          }
        : arcaneActive
        ? {
            boxShadow: '0 0 12px 3px rgba(0, 229, 255, 0.95)',
            border: '1px solid #00e5ff',
            borderRadius: '3px',
          }
        : saperaviActive
        ? {
            boxShadow: '0 0 11px 3px rgba(255, 64, 129, 0.85)',
            border: '1px solid #ff4081',
            borderRadius: '3px',
          }
        : khinkaliActive
        ? {
            boxShadow: '0 0 11px 3px rgba(255, 145, 0, 0.85)',
            border: '1px solid #ff9100',
            borderRadius: '3px',
          }
        : shieldActive
        ? {
            boxShadow: '0 0 10px 3px rgba(224, 64, 251, 0.85)',
            border: '1px solid #e040fb',
            borderRadius: '3px',
          }
        : undefined)
    : undefined;

  const stunnedEnemyStyle: React.CSSProperties | undefined = Boolean(enemyId && enemyStunTurns && enemyStunTurns > 0) ? {
    boxShadow: '0 0 12px 3px rgba(0, 229, 255, 0.85)',
    border: '1px solid #80d8ff',
    borderRadius: '4px',
  } : undefined;

  const revealedSecretStyle: React.CSSProperties | undefined = (secretsRevealed && (cell === 'W' || cell === 'R')) ? {
    boxShadow: '0 0 18px 5px rgba(255, 238, 88, 0.95)',
    border: '2px solid #ffffff',
    borderRadius: '4px',
    zIndex: 35,
  } : undefined;

  const isUltimateTile = cell === 'U';
  const ultimateTileStyle: React.CSSProperties | undefined = isUltimateTile ? {
    boxShadow: '0 0 12px 3px rgba(255, 215, 0, 0.65)',
    border: '1px solid #ffd700',
    borderRadius: '4px',
  } : undefined;

  const isBossCell = Boolean(enemyId && enemyIsBoss);
  const bossCellExtraStyle: React.CSSProperties | undefined = isBossCell ? {
    boxShadow: bossEntrancePhase === 'SUMMONING' 
      ? '0 0 35px 12px rgba(186, 104, 200, 0.95)'
      : bossEntrancePhase === 'METEOR_SLAM'
      ? '0 0 50px 18px rgba(255, 23, 68, 1)'
      : bossEntrancePhase === 'ROAR'
      ? '0 0 55px 22px rgba(255, 215, 0, 0.95)'
      : '0 0 16px 4px rgba(255, 23, 68, 0.65)',
    zIndex: 50,
    border: '1px solid #ff1744',
    borderRadius: '4px',
  } : (isBossSurrounding && bossEntrancePhase !== 'NONE') ? {
    zIndex: 40,
    border: bossEntrancePhase === 'SUMMONING' ? '1px dashed #ba68c8' : '1px solid #ff5252',
    boxShadow: bossEntrancePhase === 'SUMMONING' 
      ? '0 0 12px 2px rgba(186, 104, 200, 0.7)' 
      : '0 0 18px 4px rgba(255, 23, 68, 0.8)',
  } : undefined;

  return (
    <div 
      data-cell-x={x}
      data-cell-y={y}
      className="game-cell"
      style={{
        ...styles.cell,
        color,
        cursor,
        backgroundColor: bg,
        position: 'relative',
        ...playerBuffStyle,
        ...stunnedEnemyStyle,
        ...revealedSecretStyle,
        ...ultimateTileStyle,
        ...bossCellExtraStyle,
      }}
    >
      {glyph}
      {Boolean(enemyId && enemyStunTurns && enemyStunTurns > 0) && (
        <span
          style={{
            position: 'absolute',
            top: '-4px',
            right: '-3px',
            fontSize: '10px',
            lineHeight: 1,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 3px #00e5ff)',
          }}
        >
          💫
        </span>
      )}
      {isHovered && tooltipInfo && (() => {
        const isTopRow = y <= 2;
        const isLeftEdge = x <= 2;
        const isRightEdge = x >= GRID_SIZE - 3;
        let transform = 'translateX(-50%)';
        let leftVal = '50%';
        if (isLeftEdge) {
          transform = 'translateX(0)';
          leftVal = '0%';
        } else if (isRightEdge) {
          transform = 'translateX(-100%)';
          leftVal = '100%';
        }

        return (
          <div
            className="cell-tooltip"
            style={{
              position: 'absolute',
              [isTopRow ? 'top' : 'bottom']: '115%',
              left: leftVal,
              transform,
              backgroundColor: 'rgba(10, 10, 10, 0.95)',
              border: `1px solid ${tooltipInfo.accent}`,
              backdropFilter: 'blur(6px)',
              borderRadius: '6px',
              padding: '6px 10px',
              boxShadow: `0 6px 20px rgba(0,0,0,0.9), 0 0 12px ${tooltipInfo.accent}44`,
              zIndex: 300,
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
              textAlign: 'left',
              fontFamily: GEORGIAN_MONO_FONT,
              minWidth: '130px'
            }}
          >
            <div style={{ color: tooltipInfo.accent, fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #222', paddingBottom: '2px', marginBottom: '3px' }}>
              {tooltipInfo.title}
            </div>
            <div style={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}>
              {tooltipInfo.stats}
            </div>
            {tooltipInfo.extra && (
              <div style={{ color: '#888', fontSize: '10px', marginTop: '2px' }}>
                {tooltipInfo.extra}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
});

interface GameBoardProps {
  grid: string[][];
  playerPosition: Position;
  playerClass: CharacterClass;
  currentLevel: number;
  shieldTurns: number;
  khinkaliTurns: number;
  saperaviTurns: number;
  arcaneTurns: number;
  evasionTurns: number;
  phalanxTurns: number;
  secretsRevealed: boolean;
  enemies: Enemy[];
  projectilePath: Position[];
  projectileColor: string;
  explosionPositions: Position[];
  isAnimating: boolean;
  isBebiaActive: boolean;
  isSopoActive: boolean;
  ultimatePhase: 'NONE' | 'FRIGHTENED' | 'PROPOSING' | 'VANQUISHING' | 'CHASING' | 'FLAG';
  bebiaRunnerPos: Position | null;
  sopoRunnerPos: Position | null;
  dominickPosition: Position | null;
  bossEntrancePhase: 'NONE' | 'SUMMONING' | 'METEOR_SLAM' | 'ROAR';
  hoveredCell: { x: number; y: number } | null;
  lang: Language;
  onCellClick: (x: number, y: number) => void;
  onCellHover: (pos: { x: number; y: number } | null) => void;
  getCellTooltip: (x: number, y: number) => CellTooltipInfo | null;
  isSecretRoom: boolean;
}

const GameBoard = React.memo(function GameBoard({
  grid,
  playerPosition,
  playerClass,
  currentLevel,
  shieldTurns,
  khinkaliTurns,
  saperaviTurns,
  arcaneTurns,
  evasionTurns,
  phalanxTurns,
  secretsRevealed,
  enemies,
  projectilePath,
  projectileColor,
  explosionPositions,
  isAnimating,
  isBebiaActive,
  isSopoActive,
  ultimatePhase,
  bebiaRunnerPos,
  sopoRunnerPos,
  dominickPosition,
  bossEntrancePhase,
  hoveredCell,
  lang,
  onCellClick,
  onCellHover,
  getCellTooltip,
  isSecretRoom,
}: GameBoardProps) {
  // Pre-index spatial data into O(1) lookups
  const enemyMap = new Map<string, Enemy>();
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    enemyMap.set(`${e.x},${e.y}`, e);
  }

  const projectileSet = new Set<string>();
  for (let i = 0; i < projectilePath.length; i++) {
    const p = projectilePath[i];
    projectileSet.add(`${p.x},${p.y}`);
  }

  const explosionSet = new Set<string>();
  for (let i = 0; i < explosionPositions.length; i++) {
    const p = explosionPositions[i];
    explosionSet.add(`${p.x},${p.y}`);
  }

  const bossEnemy = enemies.find(e => e.isBoss);
  const isBossAlive = Boolean(bossEnemy);
  const canShowTooltip = !isAnimating && !isBebiaActive && !isSopoActive;

  const handleBoardClick = (e: React.MouseEvent) => {
    const target = (e.target as HTMLElement).closest('[data-cell-x]');
    if (target) {
      const x = parseInt(target.getAttribute('data-cell-x') || '-1', 10);
      const y = parseInt(target.getAttribute('data-cell-y') || '-1', 10);
      if (x >= 0 && y >= 0) {
        onCellClick(x, y);
      }
    }
  };

  const handleBoardMouseOver = (e: React.MouseEvent) => {
    const target = (e.target as HTMLElement).closest('[data-cell-x]');
    if (target) {
      const x = parseInt(target.getAttribute('data-cell-x') || '-1', 10);
      const y = parseInt(target.getAttribute('data-cell-y') || '-1', 10);
      if (x >= 0 && y >= 0) {
        onCellHover({ x, y });
      }
    }
  };

  const handleBoardMouseLeave = () => {
    onCellHover(null);
  };

  return (
    <div 
      className="game-board-rows"
      onClick={handleBoardClick}
      onMouseOver={handleBoardMouseOver}
      onMouseLeave={handleBoardMouseLeave}
    >
      {grid.map((row, y) => (
        <div key={y} style={styles.row}>
          {row.map((cell, x) => {
            const coordKey = `${x},${y}`;
            const enemy = enemyMap.get(coordKey);
            const isHovered = hoveredCell?.x === x && hoveredCell?.y === y;
            const inPath = projectileSet.has(coordKey);
            let projectileArrow: string | undefined = undefined;
            if (inPath && !enemy) {
              if (playerClass === 'Bebia') {
                projectileArrow = '🫓';
              } else {
                const dx = x - playerPosition.x;
                const dy = y - playerPosition.y;
                let arrow = '→';
                if (dx === 0 && dy < 0) arrow = '↑';
                else if (dx === 0 && dy > 0) arrow = '↓';
                else if (dx < 0 && dy === 0) arrow = '←';
                else if (dx > 0 && dy === 0) arrow = '→';
                else if (Math.abs(dx) > 0 && Math.abs(dy) > 0) {
                  if (dx > 0 && dy < 0) arrow = '↗';
                  else if (dx < 0 && dy < 0) arrow = '↖';
                  else if (dx > 0 && dy > 0) arrow = '↘';
                  else if (dx < 0 && dy > 0) arrow = '↙';
                }
                projectileArrow = arrow;
              }
            }

            const isBossSurrounding = Boolean(
              bossEnemy && 
              bossEntrancePhase !== 'NONE' && 
              Math.max(Math.abs(x - bossEnemy.x), Math.abs(y - bossEnemy.y)) === 1
            );

            return (
              <GameCell
                key={x}
                x={x}
                y={y}
                cell={cell}
                isPlayer={x === playerPosition.x && y === playerPosition.y}
                playerClass={playerClass}
                isAnimating={isAnimating}
                shieldActive={shieldTurns > 0}
                khinkaliActive={khinkaliTurns > 0}
                saperaviActive={saperaviTurns > 0}
                arcaneActive={arcaneTurns > 0}
                evasionActive={evasionTurns > 0}
                phalanxActive={phalanxTurns > 0}
                secretsRevealed={secretsRevealed}
                enemyId={enemy?.id}
                enemyIsBoss={enemy?.isBoss}
                enemyStunTurns={enemy?.stunTurns}
                bossEntrancePhase={bossEntrancePhase}
                isBossSurrounding={isBossSurrounding}
                isRunner={Boolean(bebiaRunnerPos && bebiaRunnerPos.x === x && bebiaRunnerPos.y === y)}
                isSopoRunner={Boolean(sopoRunnerPos && sopoRunnerPos.x === x && sopoRunnerPos.y === y)}
                isDominick={Boolean(dominickPosition && dominickPosition.x === x && dominickPosition.y === y)}
                ultimatePhase={ultimatePhase}
                currentLevel={currentLevel}
                lang={lang}
                inPath={inPath}
                projectileArrow={projectileArrow}
                projectileColor={projectileColor}
                isExplosion={explosionSet.has(coordKey)}
                isHovered={isHovered}
                tooltipInfo={isHovered && canShowTooltip ? getCellTooltip(x, y) : null}
                isBossAlive={isBossAlive}
                isSecretRoom={isSecretRoom}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
});
