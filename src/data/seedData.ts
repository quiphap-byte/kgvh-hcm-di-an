/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JourneyMilestone, OutstandingWork, DailyEvent, QuizQuestion, Badge, GalleryTimelineItem } from '../types';
import { rawJourneyCSV } from './journey_csv';
import { csvRawEvents } from './csvEvents';

export const DISCLAIMER_TEXT = "Nguồn tư liệu được biên soạn phục vụ mục đích minh họa trải nghiệm số hóa di sản. Người sử dụng cần đối chiếu, kiểm chứng thông tin từ các nguồn tài liệu chính thống của Đảng và Nhà nước trước khi công bố chính thức.";

function getChapter(idNum: number): number {
  if (idNum >= 1 && idNum <= 4) return 1;
  if (idNum >= 5 && idNum <= 16) return 2;
  if (idNum >= 17 && idNum <= 21) return 3;
  if (idNum >= 22 && idNum <= 42) return 4;
  if (idNum >= 43 && idNum <= 52) return 5;
  if (idNum >= 53 && idNum <= 62) return 6;
  if (idNum >= 63 && idNum <= 67) return 7;
  if (idNum >= 68 && idNum <= 72) return 8;
  if (idNum >= 73 && idNum <= 81) return 9;
  return 10;
}

function getAlias(idNum: number): string {
  if (idNum >= 1 && idNum <= 16) return "Văn Ba";
  if (idNum >= 17 && idNum <= 21) return "Nguyễn Tất Thành";
  if (idNum >= 22 && idNum <= 52) return "Nguyễn Ái Quốc";
  if (idNum >= 53 && idNum <= 62) return "Lý Thụy";
  if (idNum >= 63 && idNum <= 67) return "Thầu Chín";
  if (idNum >= 68 && idNum <= 72) return "Vương";
  if (idNum >= 73 && idNum <= 78) return "Tống Văn Sơ";
  if (idNum >= 79 && idNum <= 81) return "Lin";
  if (idNum >= 82 && idNum <= 85) return "Hồ Quang";
  return "Hồ Chí Minh";
}

function parseCSV(csvText: string): JourneyMilestone[] {
  const lines = csvText.trim().split('\n');
  const result: JourneyMilestone[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    
    const cells: string[] = [];
    let currentCell = '';
    let insideQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (insideQuotes && line[i + 1] === '"') {
          currentCell += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === ',' && !insideQuotes) {
        cells.push(currentCell.trim());
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    cells.push(currentCell.trim());

    if (cells.length < 10) continue;

    const idNum = parseInt(cells[0], 10);
    if (isNaN(idNum)) continue;

    const lat = parseFloat(cells[6]);
    const lng = parseFloat(cells[7]);

    let x = 50;
    let y = 50;
    
    if (!isNaN(lat) && !isNaN(lng)) {
      x = 15 + ((lng - (-80)) / (130 - (-80))) * (80 - 15);
      y = 75 - ((lat - (-20)) / (60 - (-20))) * (75 - 25);
      x = Math.max(5, Math.min(95, x));
      y = Math.max(5, Math.min(95, y));
    }

    const chapter = getChapter(idNum);
    const alias = getAlias(idNum);

    let image = "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80";
    const locLower = cells[3].toLowerCase();
    
    if (locLower.includes("nhà rồng") || locLower.includes("sài gòn")) {
      image = "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("singapore")) {
      image = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("marseille") || locLower.includes("pháp") || locLower.includes("paris") || locLower.includes("versailles") || locLower.includes("tours")) {
      image = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("london") || locLower.includes("anh") || locLower.includes("southampton")) {
      image = "https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("new york") || locLower.includes("mỹ") || locLower.includes("hoa kỳ")) {
      image = "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("moscow") || locLower.includes("moskva") || locLower.includes("petrograd") || locLower.includes("liên xô") || locLower.includes("nga") || locLower.includes("kremlin")) {
      image = "https://images.unsplash.com/photo-1513326738677-b964603b136d?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("quảng châu") || locLower.includes("trung quốc") || locLower.includes("hồng kông") || locLower.includes("cửu long") || locLower.includes("thượng hải")) {
      image = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("thái lan") || locLower.includes("udon") || locLower.includes("xiêm")) {
      image = "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80";
    } else if (locLower.includes("pác bó") || locLower.includes("cao bằng") || locLower.includes("cốc bó")) {
      image = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80";
    }

    result.push({
      id: "m" + idNum,
      year: parseInt(cells[1], 10),
      date: cells[2],
      location: cells[4] || cells[3],
      event: cells[8],
      significance: cells[9],
      image: image,
      coordinates: {
        x: Math.round(x),
        y: Math.round(y),
        name: cells[3],
        lat: isNaN(lat) ? undefined : lat,
        lng: isNaN(lng) ? undefined : lng
      },
      summary: cells[8].substring(0, 120) + "...",
      reflection: `Ý nghĩa lịch sử lớn lao của dấu mốc này trong sự nghiệp tìm đường cứu nước giải phóng dân tộc của Người là gì?`,
      kioskAudio: `Dấu mốc lịch sử năm ${cells[1]}: ${cells[8]} Đây là một sự kiện vô cùng ý nghĩa mang tầm vóc lịch sử lớn lao trong hành trình 30 năm bôn ba giải phóng Tổ quốc.`,
      status: "approved",
      chapter,
      alias
    });
  }

  return result;
}

export const initialMilestones: JourneyMilestone[] = parseCSV(rawJourneyCSV);

export const initialWorks: OutstandingWork[] = [
  {
    id: "w1",
    title: "Bản án chế độ thực dân Pháp",
    year: "1925",
    category: "Chính luận",
    shortDescription: "Tác phẩm chính luận đanh thép vạch trần tội ác dã man của thực dân Pháp tại Việt Nam và các nước thuộc địa.",
    context: "Viết bằng tiếng Pháp ('Le Procès de la colonisation française') tại Paris và được xuất bản lần đầu tiên vào năm 1925, thời điểm chủ nghĩa thực dân Pháp đang siết chặt áp bức thống trị.",
    mainContent: "Gồm 12 chương, trình bày chi tiết tội ác bóc lột thuế khóa, sưu dịch, đầu độc dân chúng bằng thuốc phiện và rượu, chính sách ngu dân và đàn áp đẫm máu phong trào cách mạng của thực dân Pháp.",
    historicalValue: "Là hồi kèn đánh thức tinh thần phản kháng của nhân dân các nước thuộc địa, kết nối cuộc đấu tranh của giai cấp vô sản chính quốc với phong trào giải phóng dân tộc.",
    ideologicalValue: "Thể hiện rõ lập trường kiên quyết chống đế quốc, đặt nhiệm vụ giải phóng dân tộc gắn liền với giải phóng giai cấp và nhân loại cần lao.",
    reflectionQuestions: "Qua tác phẩm này, Chủ tịch Hồ Chí Minh đã chỉ rõ bản chất tàn bạo của chế độ thuộc địa ra sao và ý nghĩa thời đại của nó là gì?",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Le_proc%C3%A8s_de_la_colonisation_fran%C3%A7aise.jpg",
    stbookLink: "https://stbook.vn/hochiminh",
    summary: "Tác phẩm xuất bản năm 1925 bằng tiếng Pháp, tố cáo mạnh mẽ tội ác của chủ nghĩa thực dân Pháp ở Việt Nam và các thuộc địa.",
    kioskAudio: "Tác phẩm 'Bản án chế độ thực dân Pháp' xuất bản năm 1925 là bản cáo trạng đanh thép, vạch trần tội ác áp bức của thực dân Pháp trước dư luận thế giới, thôi thúc đồng bào đứng lên cứu nước.",
    status: "approved"
  },
  {
    id: "w2",
    title: "Đường Kách mệnh",
    year: "1927",
    category: "Văn kiện",
    shortDescription: "Cuốn sách giáo khoa lý luận chính trị đầu tiên hướng dẫn con đường cứu nước theo chủ nghĩa Mác-Lênin cho cách mạng Việt Nam.",
    context: "Tập hợp các bài giảng của Nguyễn Ái Quốc tại các lớp huấn luyện chính trị của Hội Việt Nam Cách mạng Thanh niên ở Quảng Châu, được Bộ Tuyên truyền của Hội liên hiệp các dân tộc bị áp bức xuất bản năm 1927.",
    mainContent: "Phân tích rõ bản chất của các cuộc cách mạng trên thế giới, chỉ ra vai trò quyết định của Đảng Cộng sản kiểu mới, lý luận về lực lượng, phương pháp và khối đại đoàn kết toàn dân tộc.",
    historicalValue: "Đóng vai trò định hướng chính trị cốt lõi, chuẩn bị tư tưởng sâu sắc cho việc thành lập Đảng Cộng sản Việt Nam.",
    ideologicalValue: "Phát triển sáng tạo tư tưởng Mác-Lênin vào thực tiễn Việt Nam, nổi bật là luận điểm về đạo đức cách mạng: 'Cần kiệm liêm chính', 'Ít lòng tham muốn về vật chất'.",
    reflectionQuestions: "Chủ tịch Hồ Chí Minh đã đặt chuẩn mực về 'Tư cách một người cách mệnh' lên trang đầu tiên có ý nghĩa cốt lõi gì?",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ea/B%C3%ACa_s%C3%A1ch_%C4%90%C6%B0%E1%BB%9Dng_K%C3%A1ch_m%E1%BB%87nh.jpg",
    stbookLink: "https://stbook.vn/hochiminh",
    summary: "Cuốn sách lý luận chính trị năm 1927 tập hợp các bài giảng huấn luyện cán bộ của Người, đặt nền móng tư tưởng cho cách mạng vô sản Việt Nam.",
    kioskAudio: "'Đường Kách mệnh' năm 1927 là tác phẩm lý luận đặt nền móng cho cách mạng Việt Nam. Cuốn sách không chỉ giảng giải lý luận Mác-Lênin dễ hiểu mà còn đưa ra những bài học sâu sắc về đạo đức cách mạng chân chính.",
    status: "approved"
  },
  {
    id: "w3",
    title: "Nhật ký trong tù",
    year: "1942 - 1943",
    category: "Thơ",
    shortDescription: "Tập thơ chữ Hán gồm 133 bài thể hiện tâm hồn vĩ đại, ý chí sắt đá và nhân sinh quan cộng sản cao đẹp của Hồ Chí Minh trong cảnh ngục tù.",
    context: "Được sáng tác khi Người bị chính quyền Tưởng Giới Thạch bắt giam vô cớ và giải lui tới hơn 30 nhà giam thuộc 13 huyện tỉnh Quảng Tây, Trung Quốc từ tháng 8/1942 đến tháng 9/1943.",
    mainContent: "Ghi lại những gian khổ thể xác nơi ngục tối, đồng thời toát lên tình yêu thiên nhiên, sự đồng cảm sâu sắc với nhân dân lao động nghèo khổ và ý chí cách mạng bất khuất.",
    historicalValue: "Là di sản văn hóa quốc gia, báu vật văn học cách mạng phản ánh chân thực chân dung tinh thần anh dũng của vị lãnh tụ tối cao.",
    ideologicalValue: "Biểu tượng sáng ngời cho tinh thần lạc quan cách mạng, biến nghịch cảnh tù đày thành chất thép tinh anh của người chiến sĩ yêu nước.",
    reflectionQuestions: "'Thân thể ở trong lao, Tinh thần ở ngoài lao'. Bạn học tập được gì từ tinh thần vượt khó phi thường này?",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Nh%E1%BA%ADt_k%C3%BD_trong_t%C3%B9.jpg",
    stbookLink: "https://stbook.vn/hochiminh",
    summary: "Tập thơ gồm 133 bài chữ Hán sáng tác trong những ngày bị giam giữ tại Trung Quốc, thể hiện tinh thần thép và tâm hồn nhân đạo cao cả.",
    kioskAudio: "Tập thơ 'Nhật ký trong tù' của Bác là biểu tượng vô giá của chất thép cách mạng hòa quyện với tâm hồn thi sĩ thiêng liêng. Dù chịu trăm bề cực khổ, Người vẫn luôn hướng về Tổ quốc với niềm lạc quan chiến thắng.",
    status: "approved"
  },
  {
    id: "w4",
    title: "Tuyên ngôn Độc lập",
    year: "1945",
    category: "Văn kiện",
    shortDescription: "Văn kiện lịch sử trọng đại tuyên bố khai sinh nước Việt Nam Dân chủ Cộng hòa, chấm dứt chế độ thực dân và phong kiến.",
    context: "Chủ tịch Hồ Chí Minh soạn thảo tại căn nhà số 48 Hàng Ngang, Hà Nội và đọc trước quốc dân đồng bào tại Quảng trường Ba Đình ngày 2 tháng 9 năm 1945.",
    mainContent: "Khẳng định các quyền tự nhiên của con người và dân tộc (quyền sống, tự do, mưu cầu hạnh phúc), vạch trần luận điệu bảo hộ của Pháp, trịnh trọng công bố độc lập dân tộc trước thế giới.",
    historicalValue: "Mở ra kỷ nguyên mới: Kỷ nguyên độc lập, tự do và chủ nghĩa xã hội của dân tộc Việt Nam.",
    ideologicalValue: "Tầm vóc tư tưởng nhân loại vĩ đại khi nâng tầm quyền con người thành quyền dân tộc, đặt cơ sở pháp lý vững chắc cho chủ quyền quốc gia.",
    reflectionQuestions: "Cách đặt vấn đề trích dẫn Tuyên ngôn của Mỹ và Pháp mang lại sức thuyết phục pháp lý và nhân văn như thế nào?",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1a/Ho_Chi_Minh_reading_the_Declaration_of_Independence_of_Vietnam.JPEG",
    stbookLink: "https://stbook.vn/hochiminh",
    summary: "Bản văn kiện tuyên bố độc lập lịch sử đọc ngày 2/9/1945, khai sinh ra nước Việt Nam Dân chủ Cộng hòa.",
    kioskAudio: "Vào ngày 2 tháng 9 năm 1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đã đọc bản Tuyên ngôn Độc lập lịch sử. Bản tuyên ngôn đanh thép tuyên bố trước thế giới về sự ra đời của nước Việt Nam độc lập, tự do.",
    status: "approved"
  },
  {
    id: "w5",
    title: "Di chúc của Chủ tịch Hồ Chí Minh",
    year: "1965 - 1969",
    category: "Di chúc",
    shortDescription: "Tâm nguyện thiêng liêng cuối cùng gửi gắm toàn Đảng, toàn dân về sự nghiệp xây dựng, bảo vệ Tổ quốc và tình đoàn kết quốc tế.",
    context: "Được viết từ tháng 5/1965 và bổ sung, sửa chữa đều đặn qua các năm vào dịp sinh nhật Người, hoàn thành trước khi Người qua đời vào tháng 9/1969.",
    mainContent: "Dặn dò về đoàn kết trong Đảng, chăm lo cho thế hệ trẻ, kế hoạch xây dựng đất nước sau chiến tranh, thái độ phục vụ nhân dân và niềm tin tuyệt đối vào thắng lợi kháng chiến.",
    historicalValue: "Là một văn kiện văn hóa, lý luận, chính trị tầm vóc quốc gia có định hướng lâu dài cho con đường phát triển bền vững.",
    ideologicalValue: "Kết tinh cao đẹp nhất của tư tưởng đạo đức Hồ Chí Minh: Trọn cuộc đời dâng hiến cho dân tộc, không một chút riêng tư tư lợi.",
    reflectionQuestions: "Đoàn kết là bài học lớn nhất được Người nhấn mạnh đầu tiên trong Di chúc mang lại giá trị thực tiễn gì ngày nay?",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ea/Di_ch%C3%BAc_Ch%E1%BB%A7_t%E1%BB%8Bch_H%E1%BB%93_Ch%C3%AD_Minh_1965.jpg",
    stbookLink: "https://stbook.vn/hochiminh",
    summary: "Bản di chúc thiêng liêng được Bác viết từ 1965-1969, gửi gắm niềm tin vào thắng lợi kháng chiến và dặn dò việc xây dựng Đảng, đất nước sau chiến tranh.",
    kioskAudio: "Bản Di chúc của Chủ tịch Hồ Chí Minh là kết tinh cao đẹp nhất của tấm lòng yêu nước, thương dân bao la. Từng câu từng chữ thấm đượm tình đồng bào, chỉ lối cho thế hệ mai sau xây dựng nước Việt Nam đàng hoàng hơn, to đẹp hơn.",
    status: "approved"
  }
];

function parseEventsCSV(csvText: string): any[] {
  const result: any[] = [];
  const lines = csvText.split('\n');
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const row: string[] = [];
    let inQuotes = false;
    let currentValue = '';
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(currentValue.trim());
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    row.push(currentValue.trim());
    result.push(row);
  }
  return result;
}

function assignHistoricalImage(title: string, eventText: string, quote: string): { url: string; caption: string } {
  const combined = (title + " " + eventText + " " + quote).toLowerCase();
  if (combined.includes("bến nhà rồng") || combined.includes("ra đi") || combined.includes("latouche") || combined.includes("văn ba") || combined.includes("1911")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/3/30/Portrait_of_Nguyen_Ai_Quoc_in_Paris_1921.jpg",
      caption: "Người thanh niên yêu nước Nguyễn Tất Thành nung nấu quyết tâm tìm đường cứu nước"
    };
  }
  if (combined.includes("tuyên ngôn") || combined.includes("quốc khánh") || combined.includes("ba đình") || combined.includes("1945")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Ho_Chi_Minh_reading_the_Declaration_of_Independence_1945.jpg",
      caption: "Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập ngày 2/9/1945 tại Quảng trường Ba Đình"
    };
  }
  if (combined.includes("biên giới") || combined.includes("thu đông") || combined.includes("chiến dịch") || combined.includes("1950")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/0/02/Ho_Chi_Minh_in_the_border_campaign_1950.jpg",
      caption: "Chủ tịch Hồ Chí Minh quan sát trận địa và chỉ đạo Chiến dịch Biên giới Thu Đông năm 1950"
    };
  }
  if (combined.includes("di chúc") || combined.includes("1965") || combined.includes("nhà sàn") || combined.includes("1969")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/4/44/Ho_Chi_Minh_writing_at_his_desk.jpg",
      caption: "Bác Hồ làm việc tại ngôi nhà sàn trong Phủ Chủ tịch để soạn thảo Di chúc"
    };
  }
  if (combined.includes("đại hội tours") || combined.includes("tours") || combined.includes("1920") || combined.includes("pháp") || combined.includes("xã hội")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Nguyen_Ai_Quoc_at_the_Tours_Congress.jpg",
      caption: "Nguyễn Ái Quốc phát biểu tại Đại hội Đảng Xã hội Pháp ở Tours, tháng 12 năm 1920"
    };
  }
  if (combined.includes("pác bó") || combined.includes("cao bằng") || combined.includes("trở về nước") || combined.includes("1941") || combined.includes("trở về tổ quốc")) {
    return {
      url: "https://upload.wikimedia.org/wikipedia/commons/2/25/H%E1%BB%93_Ch%C3%AD_Minh_v%C3%A0_v%C3%B5_Nguy%C3%AAn_Gi%C3%A1p.jpg",
      caption: "Bác Hồ và đồng chí Võ Nguyên Giáp tại Pác Bó bàn bạc mưu lược cách mạng, 1941"
    };
  }
  
  return {
    url: "https://upload.wikimedia.org/wikipedia/commons/0/09/Ho_Chi_Minh_portrait_1946.jpg",
    caption: "Chân dung Chủ tịch Hồ Chí Minh vĩ đại - Vị cha già kính yêu của dân tộc"
  };
}

function mapRowToDailyEvent(row: string[]): DailyEvent {
  const stt = row[0];
  const dateStr = row[1] || '';
  const titleRaw = row[2] || '';
  const quoteRaw = row[3] || '';
  const eventRaw = row[4] || '';
  const yearRaw = row[5] || '';
  
  const [dayStr, monthStr] = dateStr.split('/');
  const day = parseInt(dayStr, 10) || 1;
  const month = parseInt(monthStr, 10) || 1;
  
  let title = titleRaw.replace(/^"|"$/g, '').trim();
  let quote = quoteRaw.replace(/^"|"$/g, '').trim();
  let eventText = eventRaw.replace(/^"|"$/g, '').trim();
  let year = yearRaw.replace(/^"|"$/g, '').trim();
  
  if (!title) {
    if (quote) {
      title = "Lời dạy của Chủ tịch Hồ Chí Minh";
    } else {
      title = "Sự kiện lịch sử ngày này";
    }
  }
  
  if (!eventText) {
    if (title && year) {
      eventText = `Ghi dấu sự kiện lịch sử "${title}" diễn ra vào năm ${year}. Trong hành trình cách mạng vĩ đại, tấm gương đạo đức và lý tưởng của Người luôn là nguồn cảm hứng cho muôn đời sau.`;
    } else if (quote) {
      eventText = `Vào ngày này, Chủ tịch Hồ Chí Minh đã gửi gắm thông điệp sâu sắc: "${quote}". Đây là bài học quý giá về tư tưởng đạo đức cách mạng, dặn dặn thế hệ trẻ không ngừng phấn đấu học tập, tu dưỡng đạo đức toàn diện.`;
    } else {
      eventText = `Một ngày lịch sử ý nghĩa trong biên niên tiểu sử hoạt động của Chủ tịch Hồ Chí Minh vĩ đại. Từng bước đi, câu nói của Người luôn đồng hành cùng chiều dài lịch sử cách mạng dân tộc.`;
    }
  } else {
    if (year && !eventText.includes(year)) {
      eventText += ` (Năm ${year})`;
    }
  }
  
  const reflection = `Tư tưởng "${quote || title}" gợi mở cho chúng ta ý thức thế nào về vai trò, trách nhiệm của thế hệ trẻ trong công cuộc xây dựng và bảo vệ Tổ quốc ngày nay?`;
  const imgData = assignHistoricalImage(title, eventText, quote);
  
  return {
    id: `e-csv-${stt}`,
    month,
    day,
    title,
    event: eventText,
    quote: quote || undefined,
    year: year || undefined,
    reflection,
    imageUrl: imgData.url,
    imageCaption: imgData.caption,
    status: 'approved'
  };
}

export const initialDailyEvents: DailyEvent[] = parseEventsCSV(csvRawEvents).map(mapRowToDailyEvent);

export const initialQuizzes: QuizQuestion[] = [
  // Journey Category Quizzes
  {
    id: "q1",
    category: "journey",
    question: "Bác Hồ đã ra đi tìm đường cứu nước vào ngày tháng năm nào và tại đâu?",
    options: [
      "Ngày 19/05/1890 tại Kim Liên, Nghệ An",
      "Ngày 05/06/1911 tại Bến Nhà Rồng, Sài Gòn",
      "Ngày 18/06/1919 tại Paris, Pháp",
      "Ngày 28/01/1941 tại Pác Bó, Cao Bằng"
    ],
    correctAnswer: 1,
    explanation: "Vào ngày 05/06/1911, người thanh niên Nguyễn Tất Thành lấy tên Văn Ba, lên tàu Amiral Latouche-Tréville rời Bến Nhà Rồng ra đi cứu nước.",
    status: "approved"
  },
  {
    id: "q2",
    category: "journey",
    question: "Ký tên Nguyễn Ái Quốc, Người đã gửi văn bản nào đến Hội nghị Hòa bình Versailles năm 1919?",
    options: [
      "Tuyên ngôn Độc lập",
      "Bản án chế độ thực dân Pháp",
      "Yêu sách của nhân dân An Nam",
      "Lời kêu gọi toàn quốc kháng chiến"
    ],
    correctAnswer: 2,
    explanation: "Năm 1919, Người gửi bản 'Yêu sách của nhân dân An Nam' gồm 8 điểm đòi quyền tự do dân chủ căn bản cho dân tộc.",
    status: "approved"
  },
  {
    id: "q3",
    category: "journey",
    question: "Sự kiện lịch sử nào đánh dấu bước ngoặt tư tưởng của Bác chuyển từ chủ nghĩa yêu nước sang chủ nghĩa cộng sản?",
    options: [
      "Người ra đi tìm đường cứu nước (1911)",
      "Người tham gia thành lập Đảng Cộng sản Pháp tại Đại hội Tours (12/1920)",
      "Người đặt chân đến đất nước Xô Viết (1923)",
      "Người trở về nước xây dựng căn cứ địa Cao Bằng (1941)"
    ],
    correctAnswer: 1,
    explanation: "Đại hội Tours tháng 12/1920, Nguyễn Ái Quốc bỏ phiếu tán thành gia nhập Quốc tế III và sáng lập Đảng Cộng sản Pháp, đánh dấu bước chuyển sang chủ nghĩa cộng sản khoa học.",
    status: "approved"
  },
  {
    id: "q4",
    category: "journey",
    question: "Tổ chức cách mạng nào do Nguyễn Ái Quốc thành lập tại Quảng Châu năm 1925, tiền thân của Đảng Cộng sản Việt Nam?",
    options: [
      "Hội Việt Nam Cách mạng Đồng minh",
      "Hội Việt Nam Cách mạng Thanh niên",
      "Đông Dương Cộng sản Đảng",
      "An Nam Cộng sản Liên đoàn"
    ],
    correctAnswer: 1,
    explanation: "Tháng 6/1925, Nguyễn Ái Quốc thành lập Hội Việt Nam Cách mạng Thanh niên nhằm truyền bá lý luận cách mạng và đào tạo cán bộ chuẩn bị lập Đảng.",
    status: "approved"
  },
  {
    id: "q5",
    category: "journey",
    question: "Lãnh tụ Nguyễn Ái Quốc trở về đất mẹ trực tiếp lãnh đạo phong trào cách mạng vào năm nào sau 30 năm bôn ba?",
    options: [
      "Năm 1930",
      "Năm 1941",
      "Năm 1945",
      "Năm 1946"
    ],
    correctAnswer: 1,
    explanation: "Ngày 28/01/1941, Người vượt biên giới Việt - Trung trở về Cao Bằng lập căn cứ cách mạng tại hang Pác Bó.",
    status: "approved"
  },

  // Works Category Quizzes
  {
    id: "q6",
    category: "works",
    question: "Tác phẩm 'Bản án chế độ thực dân Pháp' xuất bản lần đầu vào năm nào và bằng ngôn ngữ nào?",
    options: [
      "Năm 1920 bằng tiếng Anh",
      "Năm 1925 bằng tiếng Pháp",
      "Năm 1927 bằng tiếng Trung",
      "Năm 1945 bằng tiếng Việt"
    ],
    correctAnswer: 1,
    explanation: "Tác phẩm chính luận xuất sắc này được viết bằng tiếng Pháp ('Le Procès de la colonisation française') và xuất bản lần đầu tại Paris năm 1925.",
    status: "approved"
  },
  {
    id: "q7",
    category: "works",
    question: "Cuốn sách giáo khoa chính trị đầu tiên do Người biên soạn, chỉ ra lý luận thành lập Đảng là cuốn nào?",
    options: [
      "Đường Kách mệnh",
      "Nhật ký trong tù",
      "Tuyên ngôn Độc lập",
      "Dân vận"
    ],
    correctAnswer: 0,
    explanation: "Cuốn 'Đường Kách mệnh' năm 1927 tập hợp các bài giảng của Người, chỉ ra cách thức tổ chức và đạo đức của một người cách mạng chân chính.",
    status: "approved"
  },
  {
    id: "q8",
    category: "works",
    question: "Tập thơ 'Nhật ký trong tù' được Chủ tịch Hồ Chí Minh sáng tác trong hoàn cảnh nào?",
    options: [
      "Khi Người đang công tác học tập tại Liên Xô",
      "Khi Người bị chính quyền Tưởng Giới Thạch bắt giam vô cớ tại Quảng Tây",
      "Khi Người sống bí mật tại hang Pác Bó",
      "Khi Người chỉ đạo cuộc chiến tranh kháng chiến tại chiến khu Việt Bắc"
    ],
    correctAnswer: 1,
    explanation: "Bác sáng tác tập thơ gồm 133 bài chữ Hán trong những ngày bị giam cầm vô cớ ở Quảng Tây, Trung Quốc từ 8/1942 đến 9/1943.",
    status: "approved"
  },
  {
    id: "q9",
    category: "works",
    question: "Chủ tịch Hồ Chí Minh đã viết Bản Tuyên ngôn Độc lập tại đâu?",
    options: [
      "Hang Pác Bó, Cao Bằng",
      "Căn nhà số 48 Hàng Ngang, Hà Nội",
      "Phủ Chủ tịch, Hà Nội",
      "Chiến khu Tân Trào, Tuyên Quang"
    ],
    correctAnswer: 1,
    explanation: "Bản Tuyên ngôn Độc lập được Bác trực tiếp soạn thảo tại tầng 2 căn nhà số 48 phố Hàng Ngang, quận Hoàn Kiếm, Hà Nội cuối tháng 8/1945.",
    status: "approved"
  },
  {
    id: "q10",
    category: "works",
    question: "Trong bản Di chúc thiêng liêng, điều đầu tiên Chủ tịch Hồ Chí Minh căn dặn toàn Đảng ta là gì?",
    options: [
      "Chăm lo bồi dưỡng thế hệ cách mạng cho đời sau",
      "Thực hiện chính sách xã hội, xóa đói giảm nghèo",
      "Giữ gìn sự đoàn kết nhất trí của Đảng như giữ gìn con ngươi của mắt mình",
      "Mở rộng quan hệ ngoại giao hữu nghị quốc tế"
    ],
    correctAnswer: 2,
    explanation: "Bác viết: 'Trước hết nói về Đảng - Nhờ đoàn kết chặt chẽ... phải giữ gìn sự đoàn kết nhất trí của Đảng như giữ gìn con ngươi của mắt mình'.",
    status: "approved"
  },

  // Events Category Quizzes
  {
    id: "q11",
    category: "events",
    question: "Câu nói bất hủ 'Không có gì quý hơn độc lập, tự do' được Bác viết và phát biểu trong bối cảnh nào?",
    options: [
      "Tuyên ngôn Độc lập năm 1945",
      "Lời kêu gọi Toàn quốc kháng chiến năm 1946",
      "Lời kêu gọi chống Mỹ cứu nước năm 1966",
      "Bản Di chúc năm 1969"
    ],
    correctAnswer: 2,
    explanation: "Trong bối cảnh đế quốc Mỹ ném bom phá hoại miền Bắc dữ dội nhất, ngày 17/07/1966, Bác ra lời kêu gọi khẳng định chân lý 'Không có gì quý hơn độc lập, tự do'.",
    status: "approved"
  },
  {
    id: "q12",
    category: "events",
    question: "Bài báo 'Dân vận' nổi tiếng của Bác được công bố lần đầu tiên vào ngày tháng năm nào?",
    options: [
      "Ngày 03/02/1930",
      "Ngày 19/12/1946",
      "Ngày 15/10/1949",
      "Ngày 02/09/1969"
    ],
    correctAnswer: 2,
    explanation: "Bài báo 'Dân vận' quan trọng bậc nhất chỉ dẫn công tác dân vận của Đảng được Bác ký bút danh X.Y.Z đăng ngày 15/10/1949.",
    status: "approved"
  },
  {
    id: "q13",
    category: "events",
    question: "Bác Hồ triệu tập Hội nghị Chính trị Đặc biệt (3/1964) nhằm mục đích gì?",
    options: [
      "Để chuẩn bị kế hoạch cải cách ruộng đất miền Bắc",
      "Đưa ra lời kêu gọi kiên quyết đại đoàn kết, vượt qua khó khăn và đấu tranh thống nhất Tổ quốc",
      "Công bố việc sáp nhập các hợp tác xã sản xuất nông nghiệp",
      "Chào mừng Đại hội lần thứ III của Đảng Cộng sản Việt Nam"
    ],
    correctAnswer: 1,
    explanation: "Hội nghị Chính trị Đặc biệt được ví như 'Hội nghị Diên Hồng thời hiện đại' nhằm động viên tinh thần, củng cố ý chí thống nhất của đồng bào cả nước trước bước ngoặt chiến tranh.",
    status: "approved"
  },
  {
    id: "q14",
    category: "events",
    question: "5 điều Bác Hồ dạy Thiếu niên Nhi đồng được Người viết nhân dịp thành lập tổ chức nào?",
    options: [
      "Đội Thiếu niên Tiền phong Hồ Chí Minh",
      "Đoàn Thanh niên Cộng sản Hồ Chí Minh",
      "Hội Liên hiệp Thanh niên Việt Nam",
      "Mặt trận Việt Minh"
    ],
    correctAnswer: 0,
    explanation: "5 điều răn dạy vàng ngọc được Người đưa ra gắn liền với truyền thống giáo dục rèn luyện của Đội Thiếu niên Tiền phong thành lập ngày 15/05/1941.",
    status: "approved"
  },
  {
    id: "q15",
    category: "events",
    question: "Bác Hồ đã khẳng định 'Nước Việt Nam là một, dân tộc Việt Nam là một...' nhằm đối phó với âm mưu chính trị nào?",
    options: [
      "Sự can thiệp của đế quốc Nhật Bản năm 1940",
      "Âm mưu chia cắt lâu dài đất nước của các thế lực xâm lược và bù nhìn",
      "Kế hoạch Navarre của thực dân Pháp",
      "Chính sách cấm vận kinh tế sau chiến tranh"
    ],
    correctAnswer: 1,
    explanation: "Bác luôn khẳng định chân lý 'Nước Việt Nam là một, dân tộc Việt Nam là một. Sông có thể cạn, núi có thể mòn, song chân lý ấy không bao giờ thay đổi' chống lại âm mưu chia rẽ vùng miền và chia cắt bờ cõi của kẻ thù.",
    status: "approved"
  }
];

export const initialBadges: Badge[] = [
  {
    id: "badge_journey",
    title: "Nhà khám phá hành trình",
    description: "Hoàn thành xuất sắc mini quiz của chuyên mục Hành trình 30 năm cứu nước với điểm số tuyệt đối.",
    icon: "Compass"
  },
  {
    id: "badge_works",
    title: "Người đọc di sản",
    description: "Hoàn thành xuất sắc mini quiz của chuyên mục Tác phẩm tiêu biểu của Chủ tịch Hồ Chí Minh.",
    icon: "BookOpen"
  },
  {
    id: "badge_events",
    title: "Người ghi nhớ lịch sử",
    description: "Hoàn thành xuất sắc mini quiz của chuyên mục Sự kiện lịch sử theo ngày.",
    icon: "CalendarRange"
  }
];

export const initialGallery: GalleryTimelineItem[] = [
  {
    id: "g1",
    year: "1890",
    title: "Làng Sen quê nội Chủ tịch Hồ Chí Minh",
    description: "Ngôi nhà tranh đơn sơ tại Kim Liên, Nam Đàn, Nghệ An - nơi sinh ra và nuôi dưỡng tâm hồn yêu nước, thương dân sâu sắc của cậu bé Nguyễn Sinh Cung trước khi bước vào hành trình cách mạng vĩ đại của cả dân tộc.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/52/Nh%C3%A0_B%C3%A1ch_H%E1%BB%93_Kim_Li%C3%AAn.jpg",
    period: "Thời niên thiếu (1890 - 1911)",
    status: "approved",
    createdAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "g2",
    year: "1911",
    title: "Bến Nhà Rồng - Ra đi tìm đường cứu nước",
    description: "Từ bến cảng Nhà Rồng (Sài Gòn), người thanh niên yêu nước Nguyễn Tất Thành lấy tên Văn Ba, lên con tàu buôn Amiral Latouche-Tréville ra đi tìm đường cứu nước với khát vọng tự do cháy bỏng cho đồng bào.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/3/30/Portrait_of_Nguyen_Ai_Quoc_in_Paris_1921.jpg",
    period: "Tìm đường cứu nước (1911 - 1920)",
    status: "approved",
    createdAt: "2026-01-02T00:00:00.000Z"
  },
  {
    id: "g3",
    year: "1920",
    title: "Sáng lập Đảng Cộng sản Pháp tại Đại hội Tours",
    description: "Nguyễn Ái Quốc phát biểu đầy sức thuyết phục tại Đại hội đại biểu toàn quốc lần thứ XVIII của Đảng Xã hội Pháp ở Tours, tháng 12 năm 1920, quyết định bỏ phiếu tán thành gia nhập Quốc tế Cộng sản.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Nguyen_Ai_Quoc_at_the_Tours_Congress.jpg",
    period: "Hoạt động quốc tế (1920 - 1941)",
    status: "approved",
    createdAt: "2026-01-03T00:00:00.000Z"
  },
  {
    id: "g4",
    year: "1941",
    title: "Lãnh tụ Nguyễn Ái Quốc trở về nước tại Pác Bó",
    description: "Sau 30 năm hoạt động cách mạng ở hải ngoại, Người trở về Cao Bằng năm 1941, sống tại hang Pác Bó chỉ đạo phong trào trong nước, trực tiếp lãnh đạo chuẩn bị Tổng khởi nghĩa Cách mạng Tháng Tám.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/25/H%E1%BB%93_Ch%C3%AD_Minh_v%C3%A0_v%C3%B5_Nguy%C3%AAn_Gi%C3%A1p.jpg",
    period: "Kháng chiến & Độc lập (1941 - 1954)",
    status: "approved",
    createdAt: "2026-01-04T00:00:00.000Z"
  },
  {
    id: "g5",
    year: "1945",
    title: "Đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam mới",
    description: "Chủ tịch Hồ Chí Minh đứng trên đài danh dự tại Quảng trường Ba Đình lịch sử vào ngày 2/9/1945, dõng dạc đọc bản Tuyên ngôn Độc lập, tuyên bố với toàn thể thế giới sự ra đời của nước Việt Nam Dân chủ Cộng hòa.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Ho_Chi_Minh_reading_the_Declaration_of_Independence_1945.jpg",
    period: "Kháng chiến & Độc lập (1941 - 1954)",
    status: "approved",
    createdAt: "2026-01-05T00:00:00.000Z"
  },
  {
    id: "g6",
    year: "1950",
    title: "Chỉ đạo Chiến dịch Biên giới Thu Đông",
    description: "Hình ảnh lịch sử khắc ghi Bác Hồ trực tiếp lên mặt trận chỉ đạo, quan sát trận địa tại núi Báo Đông. Lối sống giản dị, gần gũi chiến sĩ của Người truyền ngọn lửa chiến thắng hào hùng cho toàn quân.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/02/Ho_Chi_Minh_in_the_border_campaign_1950.jpg",
    period: "Kháng chiến & Độc lập (1941 - 1954)",
    status: "approved",
    createdAt: "2026-01-06T00:00:00.000Z"
  },
  {
    id: "g7",
    year: "1965",
    title: "Soạn thảo Di chúc thiêng liêng tại Nhà sàn",
    description: "Nhà lãnh tụ kiệt xuất viết bức thông điệp lịch sử dặn dò muôn đời sau tại chiếc bàn gỗ mộc mạc bên trong căn nhà sàn gỗ Phủ Chủ tịch, thể hiện tinh thần cách mạng tối cao và nhân sinh quan vô ngã vì dân vì nước.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/4/44/Ho_Chi_Minh_writing_at_his_desk.jpg",
    period: "Xây dựng Tổ quốc (1954 - 1969)",
    status: "approved",
    createdAt: "2026-01-07T00:00:00.000Z"
  }
];

