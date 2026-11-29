// What is really around each city or region of TJ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow steppe", places: [
  ["dushanbe|душанбе|stalinabad|сталинабад|varzob|варзоб|vahdat|вахдат|ваҳдат|hisor|hissar|гиссар|ҳисор|tursunzoda|tursunzade|турсунзода|турсунзаде|rudaki|rasht|рашт|garm|gharm|nurobod|tavildara|faizobod|roghun|rogun|рогун|districts of republican subordination|region of republican subordination|RRP|DRS", "snow steppe"],
  ["sughd|sugd|soghd|суғд|согд|согдийская|khujand|khujand city|khodjent|khodzhent|хуҷанд|худжанд|ходжент|leninabad|ленинабад|istaravshan|истаравшан|ura-tyube|ura-tube|isfara|исфара|kanibadam|konibodom|buston|chkalovsk|guliston tajikistan|kayrakkum|qayroqqum|ghafurov|gafurov|zafarobod|asht", "steppe snow fields"],
  ["panjakent|panjikent|penjikent|pendzhikent|панҷакент|пенджикент|ayni|aini|zeravshan valley|zarafshon tajikistan|iskanderkul|fann mountains|fan mountains|seven lakes|marguzor", "snow steppe"],
  ["khatlon|хатлон|bokhtar|bohtar|бохтар|qurghonteppa|kurgan-tyube|kurgan-tube|курган-тюбе|қӯрғонтеппа|kulob|kulyab|kŭlob|кӯлоб|куляб|danghara|dangara|norak|nurek|нурек|норак|vose|farkhor|panj|shahrituz|jaloliddin balkhi|kolkhozabad|yovon|vakhsh|levakant|sarband|kushoniyon|hamadoni", "steppe fields"],
  ["gorno-badakhshan|gorno badakhshan|GBAO|badakhshan tajikistan|kuhistoni badakhshon|бадахшон|бадахшан|горно-бадахшанская|khorog|khorugh|хоруғ|хорог|murghab|murgab|мурғоб|мургаб|ishkoshim|ishkashim tajikistan|wakhan tajikistan|rushan|roshtqala|vanj|darvoz|qalai khumb|kalaikhum|pamir|pamirs|pamir highway", "snow steppe"],
] };
