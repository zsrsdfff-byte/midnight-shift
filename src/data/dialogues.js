export const DIALOGUES = {
  // 岗前新手教程开场（带教周二线 2 句简明迎新）
  tutorial_intro: [
    {
      speaker: '周铭（二线主治）',
      role: '急诊带教主治医师',
      portrait: 'senior_zhou',
      mood: 'warm',
      text: '欢迎来市一院急诊报到！正式接手通宵大夜班前，我们先用 1 号床的【岗前模拟演练病例】把核心抢救流程跑通一遍。',
    },
    {
      speaker: '周铭（二线主治）',
      role: '急诊带教主治医师',
      portrait: 'senior_zhou',
      mood: 'warm',
      text: '别紧张，模拟演练没有抢救失败惩罚——跟着屏幕上方高亮提示一步步操作，不到一分钟你就能完全上手！',
    },
  ],

  // Day 1 开场：双床并发预警
  day1_intro: [
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '刚接了 120 预警，54 岁的陈建国突发剧烈胸痛 40 分钟、大汗淋漓，已经推到 1 号抢救床了。',
    },
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '你是高年资住院医，先主导接诊 1 号床。今晚急诊很忙，随时可能有第二辆救护车进来，注意合理分配注意力、盯紧血压红线！有需要随时一键呼叫我确认。',
    },
  ],

  // Day 2 清晨走出医院（抢救成功版）
  day2_dawn_saved: [
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'tired',
      text: '清晨八点零五分。急诊大门一推开，冷空气混着对面面馆飘来的牛骨汤香气扑面而来。',
    },
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'warm',
      text: '熬过一场双床并发的通宵大夜班，今天是全天补休！没有监护报警也没有医嘱——先去老周面馆吃碗热面，再去晨光咖啡馆坐坐，然后回公寓好好补觉。',
    },
  ],

  day2_dawn_lost: [
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'tired',
      text: '走出急诊大门的时候，天已经大亮了。街道上行色匆匆的早高峰人群，像另一个完全没有停顿过的世界。',
    },
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'tired',
      text: '昨晚的抢救没能全部留住……今天全天补休。去街口老周那儿喝口热汤缓一缓，再去咖啡馆安静坐一会儿吧。',
    },
  ],

  // Day 2 晨光咖啡馆偶遇康复出院的 2 号床患者苏晚晴！（临床 100% 合理：过敏性休克留观稳定次日即可出院！）
  day2_cafe_su_reunion: [
    {
      speaker: '苏晚晴',
      role: '昨晚 2 号床过敏性休克患者 · 已留观出院',
      portrait: 'su_casual',
      mood: 'relieved',
      text: '咦——医生？！您换了便装我差点没认出来！我刚在急诊留观室办完出院，想买杯热茶暖暖身子就碰上您了！',
    },
    {
      speaker: '苏晚晴',
      role: '广告策划 · 康复出院',
      portrait: 'su_casual',
      mood: 'warm',
      text: '昨晚喉咙快憋死的时候真的吓傻了……留观室护士说，多亏您当时一点没犹豫直接给我肌注了肾上腺素，不然再晚几分钟就得气管插管了。',
      choices: [
        {
          label: '“以后点外卖一定备注严重海鲜过敏，最好随身备支肾上腺素笔，看到你气色恢复真好。”',
          empathyDelta: 2,
          stressDelta: -14,
          reply: {
            speaker: '苏晚晴',
            role: '广告策划 · 康复出院',
            portrait: 'su_casual',
            mood: 'warm',
            text: '嗯！我已经把海鲜外卖拉黑了，也打算去配一支随身带着！今天您下夜班，靠窗那杯热拿铁我已经悄悄跟店长林晓结完账啦，您一定要好好休息！',
          },
        },
        {
          label: '“这都是急诊医生的本职，留观没事了就早点回家补个觉，别再熬夜加班啦。”',
          empathyDelta: 1,
          stressDelta: -10,
          reply: {
            speaker: '苏晚晴',
            role: '广告策划 · 康复出院',
            portrait: 'su_casual',
            mood: 'warm',
            text: '哈哈，刚请了两天年假！能在医院门口咖啡馆当面跟救命恩人说声谢谢，真的太好了！',
          },
        },
      ],
    },
  ],

  day2_noodle_chat_saved: [
    {
      speaker: '老周',
      role: '老周深夜面馆老板',
      portrait: 'zhou_boss',
      mood: 'warm',
      text: '慢点吃别烫着！我看昨晚急诊门口两辆 120 接连闪灯，肯定忙到脚不沾地了吧？',
      choices: [
        {
          label: '“一边是急性心梗室颤，一边是海鲜过敏性休克，两头跑差点没喘过气，好在都稳住了！”',
          stressDelta: -8,
          reply: {
            speaker: '老周',
            role: '老周深夜面馆老板',
            portrait: 'zhou_boss',
            mood: 'warm',
            text: '哎哟，听着我都手心冒汗！你们白大褂真不容易。这碗面多给你舀一勺牛腩汤，趁热喝完去咖啡馆逛逛再补觉！',
          },
        },
        {
          label: '“习惯了，下夜班能吃上老周你这口热汤面，什么疲惫都散一半。”',
          stressDelta: -8,
          reply: {
            speaker: '老周',
            role: '老周深夜面馆老板',
            portrait: 'zhou_boss',
            mood: 'warm',
            text: '哈哈，我就爱听这话！医院对面开十二年面馆，图的不就是让你们下班有口热乎的嘛。',
          },
        },
      ],
    },
  ],

  day2_noodle_chat_lost: [
    {
      speaker: '老周',
      role: '老周深夜面馆老板',
      portrait: 'zhou_boss',
      mood: 'serious',
      text: '大夫，看你眼圈红着呢……昨晚急诊室没能顺顺利利的吧？',
      choices: [
        {
          label: '“……嗯，两床并发没守住，总在想如果当时优先级再果断一点就好了。”',
          stressDelta: -10,
          reply: {
            speaker: '老周',
            role: '老周深夜面馆老板',
            portrait: 'zhou_boss',
            mood: 'warm',
            text: '大夫也不是神仙啊。把热汤喝下去，难过归难过，别把自己熬垮了，明天还有别人等着你呢。',
          },
        },
        {
          label: '“没事老周，谢谢你的面，喝口汤好多了。”',
          stressDelta: -6,
          reply: {
            speaker: '老周',
            role: '老周深夜面馆老板',
            portrait: 'zhou_boss',
            mood: 'warm',
            text: '行，不问了。慢慢吃，店里暖和，多坐会儿也没事。',
          },
        },
      ],
    },
  ],

  // Day 3 上午门诊开场
  day3_clinic_intro: [
    {
      speaker: '我',
      role: '高年资住院医 · 综合门诊',
      portrait: 'player_coat',
      mood: 'warm',
      text: 'Day 3 上午排的是综合门诊，下午去心内科病房查房。门诊不像急诊室那样报警声四起，但病人常常会隐瞒真实生活习惯或自我误诊——得像侦探一样耐心听、仔细查。',
    },
  ],

  // Day 3 下午病房查房：探望术后清醒稳定中的老陈
  day3_ward_chen: [
    {
      speaker: '陈建国（老陈）',
      role: '心内科 12 床 · PCI 术后第 2 天',
      portrait: 'chen_ward',
      mood: 'relieved',
      text: '大夫！是你呀！前天晚上我疼得眼睛都发黑了，迷迷糊糊只记得你在旁边喊“所有人离开准备除颤”，又一直给我按胸口……',
    },
    {
      speaker: '陈建国（老陈）',
      role: '心内科 12 床 · PCI 术后第 2 天',
      portrait: 'chen_ward',
      mood: 'relieved',
      text: '心内科主任早上查房说，亏得急诊判断得快、没乱用降压药又及时除颤按回来了，不然我这把老骨头真交代在卸货场了。',
      choices: [
        {
          label: '（专业叮嘱）“术后还要在病房踏实住满疗程，以后双抗药千万不能停，烟也得真戒了。”',
          empathyDelta: 1,
          stressDelta: -8,
          reply: {
            speaker: '陈建国（老陈）',
            role: '心内科 12 床 · PCI 术后第 2 天',
            portrait: 'chen_ward',
            mood: 'warm',
            text: '戒！一定戒！我闺女刚把我藏在驾驶室里的两条烟全扔了。她现在还在医院门口帮我买清淡汤呢……',
          },
        },
        {
          label: '（温情共情）“最拼的是你自己撑过来了。这段时间别惦记跑车，安心养着。”',
          empathyDelta: 2,
          stressDelta: -12,
          reply: {
            speaker: '陈建国（老陈）',
            role: '心内科 12 床 · PCI 术后第 2 天',
            portrait: 'chen_ward',
            mood: 'warm',
            text: '哎……鬼门关走这一遭才明白，活着能看见闺女在床边削苹果，比多拉几趟货强太多了。谢谢你，大夫。',
          },
        },
      ],
    },
    {
      speaker: '我',
      role: '高年资住院医 · 白大褂',
      portrait: 'player_coat',
      mood: 'warm',
      text: '核对完老陈的心电监护与术后医嘱，指标都很平稳。今天的门诊和查房都圆满收尾了，傍晚下班再去街区走走吧。',
    },
  ],

  day3_ward_lost: [
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '站在这张空床前发呆呢？我刚把前天晚上的病例讨论纪要整理好了。',
    },
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'warm',
      text: '干急诊这些年，我也有几张永远忘不掉的脸。记住这份遗憾，复盘清楚每一次分诊优先级和血压波动，下一次同样的危象推门进来时，你的手会更稳。',
      choices: [
        {
          label: '“谢谢周老师，我已经把复盘记在笔记里了，下次一定守得更牢。”',
          empathyDelta: 2,
          stressDelta: -10,
          reply: {
            speaker: '周铭（二线主治）',
            role: '急诊二线主治医师',
            portrait: 'senior_zhou',
            mood: 'warm',
            text: '嗯，上午的门诊看得很扎实，白班差不多结束了，早点脱掉白大褂去街上吃顿晚饭吧。',
          },
        },
      ],
    },
  ],

  day3_street_reunion_saved: [
    {
      speaker: '陈雨',
      role: '老陈的女儿 · 刚打包完清淡热汤',
      portrait: 'chen_daughter',
      mood: 'warm',
      text: '啊——您是前天夜里在急诊救了我爸的那位医生吧？！我刚听病房护士说您今天下午还来看过他！',
    },
    {
      speaker: '陈雨',
      role: '老陈的女儿 · 刚打包完清淡热汤',
      portrait: 'chen_daughter',
      mood: 'relieved',
      text: '我爸住院还得住一周，医生说只能吃清淡少油的，我就请老周叔帮着炖了份去油青菜排骨汤带上去。',
    },
    {
      speaker: '陈雨',
      role: '老陈的女儿 · 刚打包完清淡热汤',
      portrait: 'chen_daughter',
      mood: 'warm',
      text: '医院规定不能收红包，我跟老周叔说好了，您今晚这顿晚饭务必让我结账，再多加个煎荷包蛋——真的，谢谢您把爸爸还给了我们家！',
      choices: [
        {
          label: '“那荷包蛋我就不客气地收下了！快趁热把汤带回病房，有事随时找我们。”',
          empathyDelta: 2,
          stressDelta: -18,
          reply: {
            speaker: '陈雨',
            role: '老陈的女儿',
            portrait: 'chen_daughter',
            mood: 'warm',
            text: '好！等我爸过两周出院复查稳定了，我们一定再路过这儿跟您打招呼。医生，您下班也一定要好好吃饭呀！',
          },
        },
        {
          label: '“这是我们应该做的，照顾好叔叔比什么都重要，晚饭我自己来就好。”',
          empathyDelta: 1,
          stressDelta: -14,
          reply: {
            speaker: '老周',
            role: '老周深夜面馆老板',
            portrait: 'zhou_boss',
            mood: 'warm',
            text: '哈哈，小姑娘的心意你收着，这煎蛋算我老周请你们医患俩的！热腾腾的牛腩面出锅咯！',
          },
        },
      ],
    },
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'warm',
      text: '窗外霓虹刚刚亮起，急诊大楼的红色十字在街对面静静闪烁。急诊的惊心动魄、门诊的抽丝剥茧、病房的劫后余生和这一碗热面——这就是穿起白大褂的意义。',
    },
  ],

  day3_street_reunion_lost: [
    {
      speaker: '老周',
      role: '老周深夜面馆老板',
      portrait: 'zhou_boss',
      mood: 'warm',
      text: '大夫，看你今天气色稳多了。来，坐靠窗老位置，今晚这碗热汤面我多放了点青菜和香葱。',
    },
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'warm',
      text: '街对面的急诊红灯依旧亮着。这一行终究要学会带着遗憾继续往前走——吃饱这顿晚饭，下一个夜班，我会守得更牢。',
    },
  ],

  // v0.3 新增：阿强炭火烧烤 · 约周二线（周铭）下班撸串羁绊剧情！
  colleague_hangout_zhou: [
    {
      speaker: '周铭（便装）',
      role: '急诊二线主治医师 · 羁绊事件',
      portrait: 'senior_zhou_casual',
      mood: 'warm',
      text: '哈哈，没想到你还真敢约我出来撸串。在抢救室里天天绷着脸催你拉心电图、盯血压，私下其实我也最爱阿强家这口烤羊肉串配冰精酿。',
    },
    {
      speaker: '周铭（便装）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou_casual',
      mood: 'serious',
      text: '前天夜班双床并发，你其实已经比我当年当住院医时沉稳多了。我第一年独立值急诊夜班的时候，遇到个主动脉夹层没能留住，下班后一个人坐在这条街路牙子上发了两小时呆……',
      choices: [
        {
          label: '“原来周老师也有过那样的夜晚……有你在二线兜底，我抢救时心里踏实多了。”',
          empathyDelta: 2,
          stressDelta: -10,
          reply: {
            speaker: '周铭（便装）',
            role: '急诊二线主治医师',
            portrait: 'senior_zhou_casual',
            mood: 'warm',
            text: '干急诊这行，谁不是从手心冒汗熬过来的。来，碰一杯！以后值班只要我在，天塌下来咱们俩一起扛。',
          },
        },
        {
          label: '“干杯！敬所有熬过大夜班的急诊人，也敬今晚这把烤得恰到好处的羊肉串！”',
          empathyDelta: 1,
          stressDelta: -12,
          reply: {
            speaker: '周铭（便装）',
            role: '急诊二线主治医师',
            portrait: 'senior_zhou_casual',
            mood: 'warm',
            text: '哈哈，说得好！敬白大褂，也敬下班后的烟火气——今晚我请第二轮烤茄子！',
          },
        },
      ],
    },
  ],

  // v0.3 新增：街头海姆立克院前急救成功后的燃情余韵
  street_heimlich_saved: [
    {
      speaker: '阿杰',
      role: '外卖骑手 · 刚脱险大口喘气',
      portrait: 'rider_ajie',
      mood: 'relieved',
      text: '咳咳咳……呼——活过来了！刚才赶单怕超时，一口吞了半个卤蛋直接卡死在嗓子眼，憋得眼前全黑，连喊救命都发不出声……',
    },
    {
      speaker: '阿杰',
      role: '外卖骑手',
      portrait: 'rider_ajie',
      mood: 'warm',
      text: '旁边好心人差点给我灌水，亏得您冲上来一下下把我顶吐出来了！您是街对面市一院的医生吧？真的太谢谢您救了我一条命！',
    },
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'warm',
      text: '（周围路人响起一阵掌声）没事就好！送单再急也千万别狼吞虎咽，去旁边坐下顺顺气。哪怕脱了白大褂，这双手随时都能派上用场。',
    },
  ],

  // ===== v0.6 新增：Day 4 急诊夜班 B（神经与代谢盲盒专场）=====
  day4_er_intro: [
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '周四晚班刚接班，120 送来一位 68 岁退休老师，突发右侧肢体无力、说话含糊两个半小时，已经推入 1 号床了。',
    },
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '今晚特别提醒你两条急诊铁律：凡是疑似脑卒中，第一必须测血糖防“伪卒中”，第二没做【急诊头颅 CT】排除脑出血前绝不能盲目溶栓，也别拿硝酸甘油乱降血压！今晚可能还会来新病人，稳住节奏！',
    },
  ],

  // Day 5 清晨走出医院 + 老周面馆偶遇昨晚 50% 高糖救醒出院的大学生周小宇！
  day5_dawn_rest: [
    {
      speaker: '我',
      role: '高年资住院医 · 便装',
      portrait: 'player_casual',
      mood: 'warm',
      text: '周五清晨，第二个大夜班也扛过来了！今天又是下夜班全天补休——去街区吃碗热面、看看昨晚留观出院的年轻人，也可以打开顶栏【技能】花临床经验升升级！',
    },
  ],

  day5_noodle_student_reunion: [
    {
      speaker: '周小宇',
      role: '昨晚 2 号床大学生 · 低血糖纠正已出院',
      portrait: 'zhou_student',
      mood: 'relieved',
      text: '医生！！您下夜班来吃面啦？我刚办完急诊留观出院，脑子总算彻底清醒了！昨晚我室友吓坏了，还以为我熬夜中风了……',
    },
    {
      speaker: '周小宇',
      role: '考研备考大学生',
      portrait: 'zhou_student',
      mood: 'warm',
      text: '护士姐姐说我昨晚血糖掉到 1.8，多亏您第一时间测出指尖血糖直接推了 50% 高糖，几分钟人就醒了！以后打完胰岛素我一定准时吃饭，兜里也装满了水果糖！',
      choices: [
        {
          label: '“1 型糖尿病最怕打完胰岛素忘吃饭！考研加油，身体才是本钱，以后随身揣几块糖！”',
          empathyDelta: 2,
          stressDelta: -12,
          reply: {
            speaker: '周小宇',
            role: '考研备考大学生',
            portrait: 'zhou_student',
            mood: 'warm',
            text: '嗯！谢谢医生，您也趁热吃面！祝您今天补休睡个好觉！',
          },
        },
      ],
    },
  ],

  // Day 6 上午综合门诊 B 组开场
  day6_clinic_intro: [
    {
      speaker: '我',
      role: '高年资住院医 · 综合门诊',
      portrait: 'player_coat',
      mood: 'warm',
      text: '周六上午综合门诊，今天排号的两位患者据说症状都很“容易被误诊”——一位喊老胃病要开胃药的大伯，一位被家人说产后矫情的新手妈妈。沉住气，别放过任何一个细节！',
    },
  ],

  // Day 6 下午神经内科病房：探望溶栓后手脚恢复活动的赵大爷
  day6_ward_zhao_saved: [
    {
      speaker: '赵文博（赵大爷）',
      role: '神经内科卒中单元 · 溶栓术后第 2 天',
      portrait: 'zhao_stroke',
      mood: 'relieved',
      text: '大、大夫……你看我的右手，今天早上已经能稳稳抬起来拿水杯了！说话也顺溜多了！',
    },
    {
      speaker: '赵文博（赵大爷）',
      role: '退休中学语文老师',
      portrait: 'zhao_stroke',
      mood: 'warm',
      text: '神经内科主任查房直夸你们急诊争分夺秒——先查血糖、秒做头颅 CT 排除出血、在黄金 4.5 小时窗内果断静脉溶栓，不然我这半辈子教书的手真要瘫在床上了。',
      choices: [
        {
          label: '“大爷恢复得真快！以后房颤一定要遵医嘱规律抗凝，别再漏服药啦，咱们争取早日回讲台写板书！”',
          empathyDelta: 2,
          stressDelta: -14,
          reply: {
            speaker: '赵文博（赵大爷）',
            role: '退休中学语文老师',
            portrait: 'zhao_stroke',
            mood: 'warm',
            text: '一定一定！教了一辈子学生，这回轮到我乖乖听大夫的课了！明天周日您好好歇一天吧！',
          },
        },
      ],
    },
  ],

  day6_ward_zhao_lost: [
    {
      speaker: '周铭（二线主治）',
      role: '急诊二线主治医师',
      portrait: 'senior_zhou',
      mood: 'serious',
      text: '赵大爷那床没能抢在溶栓黄金窗稳住，确实可惜。脑卒中每一分钟都在掉百万级神经元，复盘清楚 CT 与溶栓流程，下次一定抢回来。明天周日完整休假，别把遗憾带进休息日。',
    },
  ],
};
