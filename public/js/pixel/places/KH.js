// What is really around each city or region of KH, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces", places: [
  ["phnom penh|phnompenh|ភ្នំពេញ|kandal|កណ្ដាល|ta khmau|takhmao|chbar ampov|sen sok|toul kork|tuol kork|daun penh|chamkarmon|chamkar mon|mean chey|russey keo|por sen chey|chroy changvar", "terraces"],
  ["preah sihanouk|sihanoukville|ព្រះសីហនុ|kampong som|kompong som|koh rong|koh rong samloem|otres", "coast beach"],
  ["kep|kep city|កែប|kampot|កំពត|bokor|kampong trach|chhuk", "coast beach terraces"],
  ["koh kong|កោះកុង|khemarak phoumin|cardamom mountains|cardamoms|chi phat|tatai", "coast beach jungle"],
  ["siem reap|សៀមរាប|angkor|angkor wat|អង្គរវត្ត|tonle sap", "terraces jungle"],
  ["mondulkiri|mondol kiri|មណ្ឌលគិរី|sen monorom|senmonorom|ratanakiri|ratanak kiri|រតនគិរី|banlung|ban lung|virachey", "jungle"],
  ["pursat|pouthisat|ពោធិ៍សាត់|stung treng|stoeng treng|ស្ទឹងត្រែង|preah vihear|ព្រះវិហារ|tbeng meanchey|prey lang", "terraces jungle"],
  ["battambang|បាត់ដំបង|pailin|ប៉ៃលិន|banteay meanchey|បន្ទាយមានជ័យ|serei saophoan|sisophon|poipet|oddar meanchey|ឧត្តរមានជ័យ|samraong|anlong veng|kampong cham|kompong cham|កំពង់ចាម|tbong khmum|ត្បូងឃ្មុំ|suong|kampong chhnang|kompong chhnang|កំពង់ឆ្នាំង|kampong speu|kompong speu|កំពង់ស្ពឺ|chbar mon|kampong thom|kompong thom|កំពង់ធំ|stung sen|kratie|kracheh|ក្រចេះ|takeo|តាកែវ|doun kaev|prey veng|ព្រៃវែង|svay rieng|ស្វាយរៀង|bavet", "terraces"],
] };
