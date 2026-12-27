// Шестте визии. h: ръст спрямо най-високия модел. pins: точка върху снимката в % (x, y).
const T='top',S='shoe';
const LOOKS=[
 {bg:'Студио',en:'Studio',h:.97,items:[
  {bg:'Широка тениска, черна',en:'Boxy tee, black',price:39,type:T,pin:[50,31]},
  {bg:'Широки дънки, светлосини',en:'Wide jeans, light blue',price:89,type:T,pin:[36,68]},
  {bg:'Маратонки, бели',en:'Chunky sneakers, white',price:119,type:S,pin:[24,96]}]},
 {bg:'Галерия',en:'Gallery',h:1,items:[
  {bg:'Плетен пуловер, маслина',en:'Knit sweater, olive',price:79,type:T,pin:[50,31]},
  {bg:'Панталон с басти, кафяв',en:'Pleated trousers, brown',price:95,type:T,pin:[36,68]},
  {bg:'Велурени боти, коняк',en:'Suede boots, cognac',price:159,type:S,pin:[26,96]}]},
 {bg:'Неделя',en:'Sunday',h:.93,items:[
  {bg:'Суитшърт с качулка, крем',en:'Hoodie, cream',price:75,type:T,pin:[50,33]},
  {bg:'Широко долнище, графит',en:'Wide sweatpants, charcoal',price:65,type:T,pin:[37,68]},
  {bg:'Маратонки, сиви',en:'Chunky sneakers, grey',price:119,type:'shoeW',pin:[29,96]}]},
 {bg:'Вечер',en:'Evening',h:.97,items:[
  {bg:'Блуза, бордо',en:'Sweatshirt, burgundy',price:69,type:T,pin:[50,31]},
  {bg:'Дънки, избеляло черно',en:'Baggy jeans, faded black',price:89,type:T,pin:[36,68]},
  {bg:'Кожени обувки, черни',en:'Leather derbies, black',price:149,type:S,pin:[27,96]}]},
 {bg:'Път',en:'Road',h:.97,items:[
  {bg:'Късо яке, тъмносиньо',en:'Boxy jacket, navy',price:129,type:T,pin:[50,33]},
  {bg:'Карго панталон, пясък',en:'Cargo trousers, sand',price:85,type:T,pin:[36,68]},
  {bg:'Кожени кецове, бели',en:'Leather sneakers, white',price:99,type:'shoeW',pin:[29,96]}]},
 {bg:'Всеки ден',en:'Every day',h:.99,items:[
  {bg:'Блуза с дълъг ръкав, сива',en:'Long-sleeve tee, grey',price:45,type:T,pin:[50,31]},
  {bg:'Широки дънки, индиго',en:'Wide jeans, indigo',price:89,type:T,pin:[36,68]},
  {bg:'Маратонки, черни',en:'Chunky sneakers, black',price:119,type:S,pin:[26,96]}]}
];
const SIZES={top:['S','M','L','XL'],shoe:['40','41','42','43','44','45'],shoeW:['36','37','38','39','40','41']};
const TXT={
 bg:{title:'Пробвай визията.',sub:'Шест визии, облечени от глава до пети. Докосни модел, за да видиш дрехите.',sizes:'Размери',inlook:'В тази визия',pieces:n=>n+' части',of:(n)=>`Визия ${n} от 6`,hint:'Докосни точка, за да избереш дрехата',addAll:'Добави цялата визия',add:'Добави в торбата',size:'Размер',chosen:'избран размер',need:'Първо избери размер.',bag:'Торба',empty:'Торбата е празна.',emptyB:'Избери визия от подиума',total:'Общо',remove:'Махни',pay:'Към плащане',demo:'Това е демо сайт. Няма истинска поръчка и нищо не се плаща.',added:n=>n===1?'Добавено в торбата':'Цялата визия е в торбата',close:'Затвори',open:'Виж визия',prev:'Предишна визия',next:'Следваща визия',sizesH:'Кой размер си?',sizesP:'Премери се през гърдите и през талията, в сантиметри. Дрехите са широки; ако си между два размера, вземи по-малкия.',chest:'Гърди',waist:'Талия',foot:'Обувките отговарят на европейските номера.',stage:'Подиум с шест визии. Стрелките го въртят, Enter отваря визията.',more:'Още бройка',less:'По-малко'},
 en:{title:'Try the look.',sub:'Six looks, styled head to toe. Tap a model to see the pieces.',sizes:'Sizes',inlook:'In this look',pieces:n=>n+' pieces',of:(n)=>`Look ${n} of 6`,hint:'Tap a dot to choose the piece',addAll:'Add the full look',add:'Add to bag',size:'Size',chosen:'chosen size',need:'Pick a size first.',bag:'Bag',empty:'Your bag is empty.',emptyB:'Pick a look from the runway',total:'Total',remove:'Remove',pay:'Go to checkout',demo:'This is a demo site. There is no real order and nothing is charged.',added:n=>n===1?'Added to bag':'The full look is in your bag',close:'Close',open:'View look',prev:'Previous look',next:'Next look',sizesH:'What size are you?',sizesP:'Measure your chest and waist in centimetres. The fit is loose; between two sizes, take the smaller one.',chest:'Chest',waist:'Waist',foot:'Shoes follow European sizes.',stage:'Runway with six looks. Arrow keys turn it, Enter opens the look.',more:'One more',less:'One less'}
};
