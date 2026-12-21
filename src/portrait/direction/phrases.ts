import { local as l, type Localized } from '../../i18n'
import type { OneHand, Pose } from '../types'

/** Directions to the subject use her own left and right. The control label
 * belongs to the photographer. The second string can be said aloud. */
type Cue = { label: Localized; line: Localized }
function cue(zh: string, en: string, words: string, translation: string): Cue {
  return { label: l(zh, en), line: l(words, translation) }
}

export const handNames: Record<OneHand, Localized> = {
  point: l('指尖点脸', 'Cheek tap'),
  chin: l('单手托颏', 'Chin frame'),
  heart: l('指尖比心', 'Mini heart'),
  cover: l('轻掩嘴角', 'Shy smile'),
  call: l('电话手', 'Call me'),
  hip: l('搭腰', 'Hip'),
  hair: l('拢发', 'Hair'),
  collar: l('抚领', 'Collar'),
  palm: l('摊开手掌', 'Palm'),
  swing: l('向前摆臂', 'Swing'),
}

export const phrases: { [K in 'hands' | 'stance' | 'gaze' | 'expression']: Record<Pose[K], Cue> } =
  {
    stance: {
      chair: cue(
        '椅边坐姿',
        'Chair seat',
        '在椅面靠前一点坐稳，膝盖朝旁边一点，让脚有地方落。',
        'Sit towards the front of the seat. Angle your knees and settle your feet.',
      ),
      sand: cue(
        '屈膝坐沙滩',
        'Sit on sand',
        '左脚踩稳，右腿往前伸一点，脚跟落下，脚尖自然朝外。',
        'Plant your left foot on the sand. Let the right heel settle farther out, toes relaxed.',
      ),
      recline: cue(
        '侧坐斜倚',
        'Recline',
        '双腿顺着胯侧过去，右手往身后挪一点，找到能轻松靠住的位置。',
        'Let your legs fall to one side. Slide your right hand back until the lean feels comfortable.',
      ),
      easy: cue(
        '放松站立',
        'Easy stance',
        '先站舒服就行，呼口气，肩膀跟着落下来。',
        'Stand however feels easy. Breathe out and let your shoulders settle.',
      ),
      weightL: cue(
        '左脚承重',
        'Weight left',
        '让左脚多出一点力，右膝盖就不用绷着了。',
        'Let the left foot carry you and soften the right knee.',
      ),
      weightR: cue(
        '右脚承重',
        'Weight right',
        '咱们把重心交给右脚，左腿松一松。',
        'Settle onto your right foot. Let the other leg relax.',
      ),
      stepL: cue(
        '左脚向前',
        'Left step',
        '左脚往前迈一小步。好，就停在刚要走的时候。',
        'Take a small step with your left foot. Pause just as you start to walk.',
      ),
      stepR: cue(
        '右脚向前',
        'Right step',
        '像要过来看看照片，右脚先往前送一点。',
        'Imagine coming over to see the picture. Lead gently with your right foot.',
      ),
      cross: cue(
        '脚踝轻叠',
        'Cross ankles',
        '这儿站得稳吗？稳的话，左脚绕到右脚前边，轻轻点地就好。',
        'If you feel steady, rest your left foot lightly in front of the right one.',
      ),
    },
    hands: {
      doubleV: cue(
        '双手比耶',
        'Double V',
        '两只手都比个耶，指尖朝向眼尾，眼睛露出来。手肘松一点。',
        'Make two peace signs. Angle the tips towards the outer corners of your eyes and soften your elbows.',
      ),
      nest: cue(
        '合手倚颊',
        'Daydream',
        '两只手轻轻合起来，靠在右脸旁边，头往手这边歪一点。别真的压上去。',
        'Bring your hands together beside your right cheek. Tip your head toward them without leaning hard.',
      ),
      heartL: cue(
        '左手比心',
        'Left heart',
        '左手抬到肩头，食指和拇指轻轻一交叉，给我一个小小的心。',
        'Lift your left hand near the shoulder. Cross the tips of your thumb and index finger into a small heart.',
      ),
      heartR: cue(
        '右手比心',
        'Right heart',
        '右手在肩头比个小心，手腕松一点，让我看清两根指尖。',
        'Make a tiny heart above your right shoulder. Relax the wrist and show the two fingertips.',
      ),
      flower: cue(
        '花式托脸',
        'Flower',
        '手腕靠近下巴，两手像花瓣一样打开。脸轻轻往前送，别压住脸颊。',
        'Bring your wrists below the chin and open both palms like petals. Bring your face forward a little.',
      ),
      ears: cue(
        '猫耳朵',
        'Cat ears',
        '把双手抬到头顶两侧，伸出食指当小猫耳，手肘自然向外放。',
        'Bring your fists beside the crown. Point both index fingers up like cat ears and let the elbows open.',
      ),
      coverL: cue(
        '左手掩唇',
        'Cover, left',
        '像听到一件好笑的事，左手轻轻挡一下嘴角，眼睛还看得到我。',
        'Imagine a funny story. Let your left fingers drift over one corner of your smile, keeping your eyes in view.',
      ),
      coverR: cue(
        '右手掩唇',
        'Cover, right',
        '用右手轻掩嘴角，像刚要笑出来，指尖放松一点。',
        'Bring your right fingers across the corner of your mouth as you start to laugh. Keep them loose.',
      ),
      callL: cue(
        '左手打电话',
        'Call, left',
        '左手做个打电话的动作，拇指在耳边，小指对着嘴角。',
        'Make a phone with your left hand, thumb near the ear and little finger near the mouth.',
      ),
      callR: cue(
        '右手打电话',
        'Call, right',
        '右手假装接电话，拇指靠近耳边，小指朝向嘴角。',
        'Pretend to answer with your right hand. Bring your thumb to your ear and little finger toward the lips.',
      ),
      pointR: cue(
        '右手点脸',
        'Right tap',
        '右手食指轻点右边脸颊，刚好碰到就停。',
        'Tap your right cheek with your right index finger. Pause just as it touches.',
      ),
      chinR: cue(
        '右手托颏',
        'Right chin',
        '右手拇指轻托下巴，食指顺着脸颊放松。',
        'Rest your right thumb under the chin with the index finger relaxed along the cheek.',
      ),
      pointL: cue(
        '左手点脸',
        'Left tap',
        '左手食指停在脸颊旁，轻轻碰一下，手腕放松。',
        'Bring your left index finger close to your cheek for a soft tap. Keep the wrist loose.',
      ),
      chinL: cue(
        '左手托颏',
        'Left chin',
        '左手拇指托到下巴下面，食指顺着下颌线走，轻轻停住。',
        'Float your left thumb just below your chin and follow the jawline with your index finger.',
      ),
      hold: cue(
        '右手持物',
        'Hold a prop',
        '用右手轻轻拿住，手腕放松，给脸旁边留些空。',
        'Hold it gently in your right hand. Relax the wrist and keep the outline of your face clear.',
      ),
      rest: cue(
        '手掌借力',
        'Support',
        '手掌找一个舒服的支点，松开手肘，肩膀慢慢沉下来。',
        'Find a comfortable place for your hands. Soften the elbows and let your shoulders drop.',
      ),
      loose: cue(
        '自然垂手',
        'Relaxed',
        '先甩甩手，慢慢停下来，指尖就让它垂着。',
        'Shake your hands out, then let the fingertips hang naturally.',
      ),
      fold: cue(
        '身前轻叠',
        'Folded',
        '两手在身前轻轻碰一下，左手搭在右手上，不用握紧。',
        'Let your hands meet low in front, left resting lightly over right.',
      ),
      elbow: cue(
        '松托手肘',
        'Elbow',
        '左手托一下右手肘，让右手在领口附近歇一会儿。',
        'Cup your right elbow with your left hand and let your right hand rest near your collar.',
      ),
      hipL: cue(
        '左手搭腰',
        'Left hip',
        '让左手顺着衣服停在腰旁，留一点空隙给手肘。',
        'Slide your left hand to your waist and let a little light show at the elbow.',
      ),
      hipR: cue(
        '右手搭腰',
        'Right hip',
        '右手在腰边歇一下，手指搭着就行。',
        'Let your right hand pause at the waist. Rest the fingers lightly.',
      ),
      hairL: cue(
        '左手拢发',
        'Hair, left',
        '用左手顺一下耳边的头发，手指从脸旁边走。',
        'Brush the hair beside your left ear, keeping your fingers beside your face.',
      ),
      hairR: cue(
        '右手拢发',
        'Hair, right',
        '右耳边那缕头发，愿意自己理一下吗？慢慢来。',
        'Would you like to tuck that strand by your right ear? Take your time.',
      ),
      collarL: cue(
        '左手抚领',
        'Left collar',
        '左手往领口的方向轻轻带一下，指尖别使劲。',
        'Bring the left hand towards your neckline. Keep the fingertips light.',
      ),
      collarR: cue(
        '右手抚领',
        'Right collar',
        '右手试着理理衣领，碰到就好，不用拽。',
        'Try smoothing the collar with your right hand. No need to pull.',
      ),
      palmL: cue(
        '摊开左手',
        'Left palm',
        '左手摊开一点，想象有一片叶子慢慢落下来。',
        'Open your left hand as though a leaf were drifting into it.',
      ),
      palmR: cue(
        '摊开右手',
        'Right palm',
        '右手轻轻托起来，像在试今天的风，手腕松一点。',
        'Float your right palm up to feel the breeze. Let the wrist soften.',
      ),
      back: cue(
        '双手放身后',
        'Behind back',
        '双手放到身后歇一会儿就行，肩还是松的。',
        'Let both hands rest behind you and keep your shoulders easy.',
      ),
      shade: cue(
        '右手遮光',
        'Shade',
        '用右手搭个小凉棚，和眉毛隔点距离，让我还能看见眼睛。',
        'Make a little shade with your right hand, high enough for me to see your eyes.',
      ),
      swingL: cue(
        '左手前摆',
        'Left swing',
        '像刚要出发那样，左胳膊跟着步子轻轻往前摆。',
        'As you set off, let your left arm swing gently forward.',
      ),
      swingR: cue(
        '右手前摆',
        'Right swing',
        '手别刻意摆，走起来的时候右手顺势到前面就好。',
        'Just let your right arm come forward with the step.',
      ),
    },
    gaze: {
      lens: cue(
        '看镜头',
        'Lens',
        '脸先不动，眼睛回来找我。对，就这儿。',
        'Hold your face there. Bring just your eyes back to me.',
      ),
      ahead: cue(
        '顺着脸朝向',
        'Ahead',
        '视线顺着鼻尖的方向看远一点，慢慢找个落点。',
        'Look into the distance in the direction your face is pointing.',
      ),
      left: cue(
        '看向自己右边',
        'Her right',
        '只把眼神往你右边带一点，脸留在原地。',
        'Move just your gaze a little to your right. Keep your face still.',
      ),
      right: cue(
        '看向自己左边',
        'Her left',
        '眼睛往你左边看一点，就像有人在那边叫你。',
        'Let your eyes drift a little to your left, as if someone called you.',
      ),
      down: cue(
        '垂眼',
        'Lowered',
        '下巴就停在这儿，目光轻轻落下来。',
        'Keep your chin there and lower your gaze gently.',
      ),
      up: cue(
        '稍稍抬眼',
        'Up',
        '眼睛稍微抬一点，像刚看到一只飞过的鸟。',
        'Let your eyes lift a little as if you just spotted a bird.',
      ),
    },
    expression: {
      calm: cue(
        '安静',
        'Quiet',
        '这张不用笑，嘴角放松，像平常听人说话那样。',
        'No smile needed here. Just listen as you would in a quiet conversation.',
      ),
      glance: cue(
        '侧眸浅笑',
        'Soft glance',
        '眼睛往你左边看一点，像听见窗外有人叫你。嘴唇放松，留一点笑意。',
        'Glance to your left as if a friend just called from the window. Relax your lips into a small smile.',
      ),
      spark: cue(
        '元气甜笑',
        'Spark',
        '看这里，像遇到好朋友那样笑一下，眼睛跟着亮起来。',
        'Look this way. Give me the smile you save for a favourite friend.',
      ),
      puff: cue(
        '俏皮鼓腮',
        'Puffed cheeks',
        '嘴唇合起来，脸颊轻轻鼓一下。好，拍到就呼气。',
        'Press your lips together and puff your cheeks just a little. Breathe out after the shot.',
      ),
      cool: cue(
        '冷感抬眸',
        'Cool gaze',
        '眉心松开，嘴唇轻轻分开，眼睛抬起来看我。',
        'Relax your brow, part your lips slightly and bring your eyes up to meet mine.',
      ),
      smile: cue(
        '浅笑',
        'Smile',
        '想起一件让你开心的小事，嘴角有一点点笑意就好。',
        'Think of a small happy moment. Let just a hint of a smile come through.',
      ),
      laugh: cue(
        '开怀笑',
        'Laugh',
        '刚才我们聊到哪儿了？对，就是那个！笑出来也没关系。',
        'Where were we? Oh, that story! It’s fine to let the laugh out.',
      ),
      curious: cue(
        '好奇',
        'Curious',
        '像是听到了一件新鲜事，轻轻挑一下眉。',
        'Imagine you’ve just heard something intriguing. Let your brows lift a little.',
      ),
      wink: cue(
        '眨单眼',
        'Wink',
        '朝我轻轻眨一下左眼，另一只眼看着镜头，嘴角带点笑。',
        'Give me a little wink with your left eye. Keep the other eye on me and let a smile creep in.',
      ),
      smirk: cue(
        '单边挑唇',
        'Half smile',
        '像听懂了一个只有我们知道的玩笑，嘴角浮起一点笑就好。',
        'Imagine you caught a private joke. Let one side of your smile appear first.',
      ),
      surprise: cue(
        '惊喜',
        'Surprised',
        '想象刚拆开最想要的礼物，眉毛抬起，嘴唇轻轻张开。',
        'Imagine opening a gift you really wanted. Lift your brows and let your lips part.',
      ),
      pout: cue(
        '轻嘟嘴',
        'Pout',
        '像要吹凉一口热茶，嘴唇轻轻向前收。',
        'Bring your lips forward as if cooling a sip of tea.',
      ),
      focused: cue(
        '凝神',
        'Intent',
        '想象在远处找一个熟人，眼睛稍眯，眉心收一点。',
        'Imagine spotting a friend in the distance. Narrow your eyes and draw your brows together.',
      ),
      bliss: cue(
        '闭眼笑',
        'Eyes-closed smile',
        '想起刚刚的趣事，闭上眼睛笑一下就好。',
        'Remember the funny bit and smile with your eyes closed for a moment.',
      ),
      serene: cue(
        '轻闭双眼',
        'Eyes closed',
        '如果愿意，轻轻闭一下眼，听一会儿周围的声音。想睁开随时都行。',
        'If you’d like, close your eyes softly and listen. Open them whenever you want.',
      ),
    },
  }
