import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getQuizzes, saveScore, unlockBadge } from '../data/db';
import { QuizQuestion, Badge } from '../types';
import { HelpCircle, Award, CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy, BookOpen, Compass, Calendar, AlertCircle, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import confetti from 'canvas-confetti';
import { playCorrectSound, playIncorrectSound, playTrophySound } from '../utils/audio';

export default function QuizPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') as 'journey' | 'works' | 'events' | null;

  // Configuration
  const [selectedCategory, setSelectedCategory] = useState<'journey' | 'works' | 'events'>(categoryParam || 'journey');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  
  // Game states
  const [started, setStarted] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizComplete, setQuizComplete] = useState<boolean>(false);
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[]>([]);
  const [shakeOptionId, setShakeOptionId] = useState<number | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const loadQuestions = () => {
    // Get all approved quizzes
    let allQuizzes = getQuizzes(true);

    // Filter by category and approved status
    let filtered = allQuizzes.filter(q => q.category === selectedCategory && q.status === 'approved');

    // Shuffle and pick maximum 5
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    setQuestions(shuffled.slice(0, 5));
  };

  const handleStartQuiz = () => {
    loadQuestions();
    setStarted(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswered(false);
    setScore(0);
    setQuizComplete(false);
  };

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || answered) return;
    setAnswered(true);
    
    const isCorrect = selectedOption === questions[currentIndex].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
      playCorrectSound();
      confetti({
        particleCount: 60,
        spread: 45,
        origin: { y: 0.85 }
      });
    } else {
      playIncorrectSound();
      setShakeOptionId(selectedOption);
      setTimeout(() => setShakeOptionId(null), 500);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setAnswered(false);
    } else {
      handleCompleteQuiz();
    }
  };

  const handleCompleteQuiz = () => {
    setQuizComplete(true);
    
    // 1. Save score to Local Storage
    saveScore(selectedCategory, score);

    // Dynamic celebration based on final score
    if (score >= 4) {
      playTrophySound();
      
      const duration = 2.5 * 1000;
      const end = Date.now() + duration;

      const interval = setInterval(() => {
        if (Date.now() > end) {
          return clearInterval(interval);
        }
        confetti({
          particleCount: 40,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.8 },
          zIndex: 1000
        });
        confetti({
          particleCount: 40,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.8 },
          zIndex: 1000
        });
      }, 150);
    } else if (score > 0) {
      playCorrectSound();
    } else {
      playIncorrectSound();
    }

    // 2. Unlock badge if perfect score of 5/5
    if (score === questions.length && questions.length > 0) {
      let badgeId = '';
      if (selectedCategory === 'journey') badgeId = 'badge_journey';
      else if (selectedCategory === 'works') badgeId = 'badge_works';
      else if (selectedCategory === 'events') badgeId = 'badge_events';

      if (badgeId) {
        const updatedBadges = unlockBadge(badgeId);
        const newlyUnlocked = updatedBadges.filter(b => b.id === badgeId);
        setUnlockedBadges(newlyUnlocked);
      }
    }
  };

  const handleRestart = () => {
    setStarted(false);
    setQuizComplete(false);
    setSelectedOption(null);
    setAnswered(false);
    setScore(0);
    setUnlockedBadges([]);
  };



  return (
    <div className={`relative min-h-screen pb-16 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isLight ? 'text-slate-800' : 'text-white'
    }`}>
      
      {/* Decorative center beams */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-full pointer-events-none ${
        isLight ? 'bg-gradient-to-b from-[#C41E3A]/10 via-transparent to-transparent' : 'bg-gradient-to-b from-[#D4AF37]/10 via-transparent to-transparent'
      }`}></div>

      {/* Outer wrapper */}
      <div className="max-w-3xl mx-auto pt-10">
        
        {/* Step 1: Selection screen before starting */}
        {!started && (
          <div className={`border rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all duration-300 ${
            isLight ? 'bg-[#FCFBF7] border-amber-500/25 shadow-amber-900/5' : 'bg-[#001c38]/90 border border-[#D4AF37]/30'
          }`}>
            <div className="absolute -top-12 -left-12 w-24 h-24 bg-[#D4AF37] opacity-10 rounded-full blur-xl pointer-events-none"></div>

            <div className={`text-center pb-6 border-b mb-6 transition-colors ${
              isLight ? 'border-stone-150' : 'border-white/10'
            }`}>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider mb-3 ${
                isLight ? 'bg-amber-100 border-amber-300 text-[#C41E3A]' : 'bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37]'
              }`}>
                <Trophy size={12} />
                Mini Quiz Tương Tác Di Sản
              </span>
              <h2 className={`text-2xl sm:text-3xl font-serif font-black ${isLight ? 'text-[#C41E3A]' : 'text-white'}`}>Khảo hạch Tri thức Lịch sử</h2>
              <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-white/50'}`}>
                Sau khi nghiên cứu qua các chuyên đề di sản của Chủ tịch Hồ Chí Minh, hãy tự kiểm tra sự hiểu biết của bản thân thông qua 5 câu trắc nghiệm nhanh để nhận các danh hiệu vinh quang.
              </p>
            </div>

            {/* Selection form */}
            <div className="py-6 space-y-6">
              
              {/* Category choice tab */}
              <div>
                <label className={`block text-xs uppercase font-extrabold tracking-wider mb-3 text-center sm:text-left ${
                  isLight ? 'text-slate-700' : 'text-[#D4AF37]'
                }`}>
                  Chọn chuyên đề khảo hạch
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => { setSelectedCategory('journey'); }}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 cursor-pointer transition-all ${
                      selectedCategory === 'journey'
                        ? isLight
                          ? 'bg-amber-50 border-[#C41E3A] text-[#C41E3A] shadow-md'
                          : 'bg-gradient-to-b from-[#C41E3A]/20 to-[#001529] border-[#C41E3A] shadow-lg shadow-red-950/40 text-white'
                        : isLight
                          ? 'bg-[#FCFBF7] hover:bg-stone-50 border-stone-200 text-slate-700'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    <Compass size={20} className={selectedCategory === 'journey' ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/40')} />
                    <div>
                      <h4 className={`font-bold text-xs sm:text-sm ${isLight ? (selectedCategory === 'journey' ? 'text-slate-900' : 'text-slate-700') : 'text-white'}`}>Hành trình 30 năm</h4>
                      <p className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Mốc lịch sử 1911 - 1941</p>
                    </div>
                  </button>

                  <button
                    onClick={() => { setSelectedCategory('works'); }}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 cursor-pointer transition-all ${
                      selectedCategory === 'works'
                        ? isLight
                          ? 'bg-amber-50 border-[#C41E3A] text-[#C41E3A] shadow-md'
                          : 'bg-gradient-to-b from-[#C41E3A]/20 to-[#001529] border-[#C41E3A] shadow-lg shadow-red-950/40 text-white'
                        : isLight
                          ? 'bg-[#FCFBF7] hover:bg-stone-50 border-stone-200 text-slate-700'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    <BookOpen size={20} className={selectedCategory === 'works' ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/40')} />
                    <div>
                      <h4 className={`font-bold text-xs sm:text-sm ${isLight ? (selectedCategory === 'works' ? 'text-slate-900' : 'text-slate-700') : 'text-white'}`}>Tác phẩm tiêu biểu</h4>
                      <p className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Văn kiện & Thơ văn di sản</p>
                    </div>
                  </button>

                  <button
                    onClick={() => { setSelectedCategory('events'); }}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-28 cursor-pointer transition-all ${
                      selectedCategory === 'events'
                        ? isLight
                          ? 'bg-amber-50 border-[#C41E3A] text-[#C41E3A] shadow-md'
                          : 'bg-gradient-to-b from-[#C41E3A]/20 to-[#001529] border-[#C41E3A] shadow-lg shadow-red-950/40 text-white'
                        : isLight
                          ? 'bg-[#FCFBF7] hover:bg-stone-50 border-stone-200 text-slate-700'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    <Calendar size={20} className={selectedCategory === 'events' ? (isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]') : (isLight ? 'text-slate-300' : 'text-white/40')} />
                    <div>
                      <h4 className={`font-bold text-xs sm:text-sm ${isLight ? (selectedCategory === 'events' ? 'text-slate-900' : 'text-slate-700') : 'text-white'}`}>Sự kiện theo ngày</h4>
                      <p className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>Câu nói & Sự kiện ngày này</p>
                    </div>
                  </button>
                </div>
              </div>



            </div>

            {/* Start Button */}
            <div className={`pt-4 border-t flex justify-end transition-colors ${
              isLight ? 'border-stone-150' : 'border-white/10'
            }`}>
              <button
                onClick={handleStartQuiz}
                className={`w-full sm:w-auto px-8 py-3.5 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                  isLight
                    ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-md'
                    : 'bg-[#D4AF37] hover:bg-[#ffe080] text-[#001529]'
                }`}
              >
                <span>Bắt đầu khảo hạch</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Game Board screen (Active Game) */}
        {started && !quizComplete && questions.length > 0 && (
          <div className={`border rounded-3xl p-6 sm:p-8 shadow-2xl relative transition-all duration-300 ${
            isLight ? 'bg-[#FCFBF7] border-amber-500/25 shadow-amber-900/5' : 'bg-[#001c38]/95 border border-white/10'
          }`}>
            
            {/* HUD Status Bar */}
            <div className={`flex items-center justify-between pb-4 border-b mb-6 transition-colors ${
              isLight ? 'border-stone-150' : 'border-white/10'
            }`}>
              <div className="flex items-center gap-2">
                <HelpCircle size={16} className={isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'} />
                <span className={`text-xs font-bold ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                  Câu hỏi {currentIndex + 1} / {questions.length}
                </span>

              </div>
              
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${
                isLight ? 'bg-amber-50 border-amber-200 text-slate-800' : 'bg-[#001020] border-white/5'
              }`}>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-bold">Số điểm: {score}</span>
              </div>
            </div>

            {/* Question Text */}
            <div className="mb-6">
              <p className={`text-base sm:text-lg font-serif font-bold leading-relaxed ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {questions[currentIndex].question}
              </p>
            </div>

            {/* Answer Options list */}
            <div className="space-y-3 mb-6">
              {questions[currentIndex].options.map((opt, oIdx) => {
                const isSelected = selectedOption === oIdx;
                const isCorrectAns = oIdx === questions[currentIndex].correctAnswer;

                let btnStyle = isLight 
                  ? 'bg-stone-50 hover:bg-stone-100 text-slate-800 border-stone-200' 
                  : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10';
                if (isSelected) {
                  btnStyle = isLight
                    ? 'bg-amber-50/80 text-slate-900 border-[#C41E3A]'
                    : 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]';
                }
                if (answered) {
                  if (isCorrectAns) {
                    btnStyle = isLight
                      ? 'bg-green-50 text-green-800 border-green-300'
                      : 'bg-green-950/30 text-green-400 border-green-500';
                  } else if (isSelected) {
                    btnStyle = isLight
                      ? 'bg-red-50 text-red-800 border-red-300'
                      : 'bg-red-950/30 text-red-400 border-red-500';
                  } else {
                    btnStyle = isLight
                      ? 'bg-stone-50/50 text-slate-400 border-stone-100 opacity-50'
                      : 'bg-white/5 text-white/30 border-transparent opacity-50';
                  }
                }

                const isShaking = shakeOptionId === oIdx;

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(oIdx)}
                    disabled={answered}
                    className={`w-full p-3.5 sm:p-4 rounded-2xl text-left border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle} ${isShaking ? 'animate-shake border-red-500 ring-2 ring-red-500/20' : ''}`}
                  >
                    <span className="flex-1 pr-1">{opt}</span>
                    {answered && isCorrectAns && <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />}
                    {answered && isSelected && !isCorrectAns && <XCircle size={16} className="text-red-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation card after submit */}
            {answered && (
              <div className={`border p-4 rounded-2xl mb-6 ${
                isLight ? 'bg-amber-50/50 border-amber-200' : 'bg-black/40 border border-white/5'
              }`}>
                <span className={`text-xs font-bold uppercase block mb-1 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>Lời giải thích chi tiết:</span>
                <p className={`text-xs sm:text-sm leading-relaxed text-justify ${isLight ? 'text-slate-700' : 'text-white/70'}`}>
                  {questions[currentIndex].explanation}
                </p>
              </div>
            )}

            {/* Action control bar */}
            <div className={`flex justify-between items-center pt-4 border-t transition-colors ${
              isLight ? 'border-stone-150' : 'border-white/10'
            }`}>
              <button
                onClick={handleRestart}
                className={`text-xs transition-colors ${isLight ? 'text-slate-400 hover:text-slate-600' : 'text-white/50 hover:text-white'}`}
              >
                Hủy khảo hạch
              </button>

              {!answered ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className={`px-6 py-2.5 disabled:opacity-40 font-black rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    isLight
                      ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-md'
                      : 'bg-[#D4AF37] hover:bg-[#ffe180] text-[#001529]'
                  }`}
                >
                  Nộp câu trả lời
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-2.5 bg-[#C41E3A] text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>{currentIndex < questions.length - 1 ? 'Câu tiếp theo' : 'Hoàn thành'}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

          </div>
        )}

        {started && questions.length === 0 && (
          <div className={`border rounded-3xl p-8 text-center ${
            isLight ? 'bg-[#FCFBF7] border-amber-500/25 shadow-md shadow-amber-900/5' : 'bg-[#001c38] border border-white/10'
          }`}>
            <AlertCircle className={`mx-auto mb-3 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`} size={48} />
            <h3 className={`text-lg font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Chưa có câu hỏi cho chuyên đề này!</h3>
            <p className={`text-sm mt-1 mb-6 ${isLight ? 'text-slate-600' : 'text-white/50'}`}>
              Vui lòng quay lại màn hình chọn lựa để tiếp tục khảo hạch.
            </p>
            <button
              onClick={handleRestart}
              className={`px-6 py-2 font-bold rounded-xl text-xs uppercase cursor-pointer ${
                isLight
                  ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm'
                  : 'bg-[#D4AF37] hover:bg-[#ffe080] text-[#001529]'
              }`}
            >
              Quay lại chọn lựa
            </button>
          </div>
        )}

        {/* Step 3: Complete & Results page */}
        {quizComplete && (
          <div className={`border rounded-3xl p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden transition-all duration-300 ${
            isLight ? 'bg-[#FCFBF7] border-amber-500/25 shadow-amber-900/5' : 'bg-[#001c38]/95 border border-[#D4AF37]/30'
          }`}>
            
            {/* Visual celebration particles banner */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>

            <Trophy className="mx-auto text-yellow-400 mb-4 animate-bounce" size={64} />
            
            <h2 className={`text-2xl sm:text-3xl font-serif font-black ${isLight ? 'text-[#C41E3A]' : 'text-white'}`}>Khảo Hạch Hoàn Thành!</h2>
            
            <p className={`text-xs sm:text-sm mt-1 uppercase tracking-widest font-semibold ${isLight ? 'text-slate-500' : 'text-white/50'}`}>
              KẾT QUẢ KHẢO HẠCH DI SẢN
            </p>

            {/* Score Ring Display */}
            <div className={`my-8 inline-flex items-center justify-center p-1 border-4 rounded-full w-36 h-36 relative bg-black/40 ${
              isLight ? 'border-amber-500/25' : 'border-[#D4AF37]/40'
            }`}>
              <div>
                <span className={`text-4xl font-extrabold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>{score}</span>
                <span className={`font-bold ${isLight ? 'text-slate-500' : 'text-white/40'}`}> / {questions.length}</span>
                <p className={`text-[10px] uppercase font-black tracking-widest mt-1 ${isLight ? 'text-slate-500' : 'text-white/40'}`}>
                  ĐÚNG {Math.round((score / questions.length) * 100)}%
                </p>
              </div>
            </div>

            {/* Unlocked badges announcement */}
            {unlockedBadges.length > 0 ? (
              <div className={`p-4 rounded-2xl border max-w-md mx-auto mb-6 text-center animate-pulse ${
                isLight ? 'bg-amber-50 border-amber-200' : 'bg-[#D4AF37]/10 border border-[#D4AF37]/40'
              }`}>
                <Sparkles className={`mx-auto mb-2 ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`} size={24} />
                <h4 className={`text-xs uppercase tracking-wider font-extrabold ${isLight ? 'text-[#C41E3A]' : 'text-[#D4AF37]'}`}>
                  Mở khóa huy hiệu danh hiệu di sản!
                </h4>
                <p className={`font-bold text-sm mt-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>"{unlockedBadges[0].title}"</p>
                <p className={`text-xs leading-relaxed mt-1 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
                  {unlockedBadges[0].description}
                </p>
              </div>
            ) : (
              <div className={`text-xs max-w-md mx-auto mb-6 ${isLight ? 'text-slate-500 font-medium' : 'text-white/50'}`}>
                {score === questions.length 
                  ? "Bạn đã xuất sắc hoàn thành cuộc khảo hạch! Huy hiệu liên quan đã được cập nhật thành công." 
                  : "Đạt số điểm tuyệt đối 5/5 để nhận Huy hiệu danh vọng cấp cao cho chuyên đề này."}
              </div>
            )}

            {/* Footer controls */}
            <div className={`flex flex-col sm:flex-row justify-center gap-3 pt-6 border-t transition-colors ${
              isLight ? 'border-stone-150' : 'border-white/10'
            }`}>
              <button
                onClick={handleRestart}
                className={`px-6 py-3 border text-xs font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 rounded-xl ${
                  isLight
                    ? 'bg-[#FCFBF7] hover:bg-stone-50 border-stone-200 text-slate-700 shadow-sm'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white'
                }`}
              >
                <RotateCcw size={14} />
                <span>Thi lại chuyên mục này</span>
              </button>

              <button
                onClick={() => navigate('/')}
                className={`px-6 py-3 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  isLight
                    ? 'bg-[#C41E3A] hover:bg-[#9E1B32] text-white shadow-sm'
                    : 'bg-[#D4AF37] hover:bg-[#ffe080] text-[#001529]'
                }`}
              >
                Quay về trang chủ
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
