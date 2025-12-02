import React, { useState } from 'react';
import { ChevronRight, RefreshCcw } from 'lucide-react';

// 性格类型定义
type PersonalityType = {
  type: string;
  description: string;
};

// 问题定义
const questions = [
  {
    id: 1,
    text: '在社交场合中，你更倾向于：',
    options: [
      { text: '成为人群中的焦点', score: 'E' },
      { text: '与少数人深入交谈', score: 'I' },
      { text: '观察他人互动', score: 'I' },
      { text: '积极组织活动', score: 'E' }
    ]
  },
  {
    id: 2,
    text: '做决定时，你通常：',
    options: [
      { text: '依据事实和数据', score: 'T' },
      { text: '考虑他人感受', score: 'F' },
      { text: '遵循直觉判断', score: 'F' },
      { text: '进行逻辑分析', score: 'T' }
    ]
  },
  {
    id: 3,
    text: '面对新项目时，你会：',
    options: [
      { text: '制定详细计划', score: 'J' },
      { text: '随机应变处理', score: 'P' },
      { text: '寻找灵活方案', score: 'P' },
      { text: '建立时间表', score: 'J' }
    ]
  },
  {
    id: 4,
    text: '处理信息时，你偏好：',
    options: [
      { text: '关注具体细节', score: 'S' },
      { text: '寻找潜在联系', score: 'N' },
      { text: '探索可能性', score: 'N' },
      { text: '依靠实际经验', score: 'S' }
    ]
  },
  {
    id: 5,
    text: '在团队中，你通常：',
    options: [
      { text: '主动承担领导角色', score: 'E' },
      { text: '专注于具体任务', score: 'I' },
      { text: '协调团队关系', score: 'F' },
      { text: '提供创新想法', score: 'N' }
    ]
  },
  {
    id: 6,
    text: '遇到问题时，你会：',
    options: [
      { text: '寻找最优解决方案', score: 'T' },
      { text: '考虑各方利益', score: 'F' },
      { text: '创新思维突破', score: 'N' },
      { text: '遵循既定流程', score: 'S' }
    ]
  },
  {
    id: 7,
    text: '工作环境中，你更喜欢：',
    options: [
      { text: '明确的规章制度', score: 'J' },
      { text: '灵活的工作方式', score: 'P' },
      { text: '创新的工作氛围', score: 'N' },
      { text: '稳定的工作节奏', score: 'S' }
    ]
  },
  {
    id: 8,
    text: '面对变化时，你的反应是：',
    options: [
      { text: '积极拥抱改变', score: 'P' },
      { text: '谨慎评估影响', score: 'J' },
      { text: '寻找创新机会', score: 'N' },
      { text: '保持现有方式', score: 'S' }
    ]
  },
  {
    id: 9,
    text: '在沟通中，你倾向于：',
    options: [
      { text: '直接表达想法', score: 'T' },
      { text: '照顾他人情绪', score: 'F' },
      { text: '分享个人感受', score: 'F' },
      { text: '讨论具体事实', score: 'T' }
    ]
  },
  {
    id: 10,
    text: '处理任务时，你习惯：',
    options: [
      { text: '按部就班完成', score: 'J' },
      { text: '灵活调整方案', score: 'P' },
      { text: '追求完美结果', score: 'J' },
      { text: '保持开放态度', score: 'P' }
    ]
  }
];

// 性格类型解释
const personalityTypes: Record<string, PersonalityType> = {
  'ISTJ': {
    type: '检查者',
    description: '严谨、负责、注重传统，做事有条理，重视规则和秩序。善于处理具体细节，是可靠的执行者。'
  },
  'ISFJ': {
    type: '守护者',
    description: '温和、细心、乐于助人，注重他人感受，具有同理心。忠诚可靠，重视和谐的人际关系。'
  },
  'INFJ': {
    type: '咨询师',
    description: '富有洞察力、理想主义、重视内在成长，追求意义。善于理解他人，具有独特的创造力。'
  },
  'INTJ': {
    type: '策划者',
    description: '独立思考、战略性思维、追求完美，善于规划。具有创新能力，追求持续改进。'
  },
  'ISTP': {
    type: '匠人',
    description: '灵活、务实、善于解决问题，喜欢动手操作。擅长处理危机，保持冷静理性。'
  },
  'ISFP': {
    type: '艺术家',
    description: '敏感、和善、享受当下，追求美感体验。重视个人价值观，富有同情心。'
  },
  'INFP': {
    type: '调停者',
    description: '理想主义、富有同情心、重视内在和谐，追求自我实现。具有创造力和适应力。'
  },
  'INTP': {
    type: '学者',
    description: '逻辑思维、追求知识、重视理论分析，善于解决复杂问题。具有创新思维。'
  },
  'ESTP': {
    type: '冒险家',
    description: '活力充沛、实干派、善于解决实际问题，享受刺激。灵活应变，善于把握机会。'
  },
  'ESFP': {
    type: '表演者',
    description: '热情活泼、随和友善、享受生活，善于交际。乐于分享，带给他人快乐。'
  },
  'ENFP': {
    type: '探险家',
    description: '热情洋溢、创意丰富、追求可能性，善于激发他人。具有感染力和同理心。'
  },
  'ENTP': {
    type: '辩论家',
    description: '创新思维、善于辩论、追求知识，喜欢挑战。具有战略眼光和适应能力。'
  },
  'ESTJ': {
    type: '管理者',
    description: '务实高效、注重秩序、善于组织，重视规则。具有领导能力和执行力。'
  },
  'ESFJ': {
    type: '主人',
    description: '友善热心、注重和谐、善于照顾他人，重视传统。具有服务精神和责任感。'
  },
  'ENFJ': {
    type: '教导者',
    description: '富有魅力、关心他人、善于激励，追求成长。具有领导才能和同理心。'
  },
  'ENTJ': {
    type: '指挥官',
    description: '果断自信、战略领导、追求效率，善于规划。具有远见卓识和组织能力。'
  }
};

function App() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<PersonalityType | null>(null);

  const handleAnswer = (score: string) => {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // 计算结果
      const personality = calculatePersonality(newAnswers);
      setResult(personalityTypes[personality]);
    }
  };

  const calculatePersonality = (answers: string[]): string => {
    const counts: Record<string, number> = {
      'E': 0, 'I': 0, 'S': 0, 'N': 0,
      'T': 0, 'F': 0, 'J': 0, 'P': 0
    };
    
    answers.forEach(answer => {
      counts[answer]++;
    });

    return [
      counts['E'] > counts['I'] ? 'E' : 'I',
      counts['S'] > counts['N'] ? 'S' : 'N',
      counts['T'] > counts['F'] ? 'T' : 'F',
      counts['J'] > counts['P'] ? 'J' : 'P'
    ].join('');
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-purple-800 mb-8">
          性格类型测试
        </h1>
        
        {!result ? (
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>问题 {currentQuestion + 1}/{questions.length}</span>
                <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 rounded-full h-2 transition-all duration-300"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <h2 className="text-xl font-semibold mb-6 text-gray-800">
              {questions[currentQuestion].text}
            </h2>

            <div className="space-y-4">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(option.score)}
                  className="w-full text-left p-4 rounded-lg border border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all duration-200 flex justify-between items-center group"
                >
                  <span>{option.text}</span>
                  <ChevronRight className="w-5 h-5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-xl p-8">
            <h2 className="text-2xl font-bold text-center text-purple-800 mb-4">
              你的性格类型：{result.type}
            </h2>
            <p className="text-gray-600 text-center mb-8">
              {result.description}
            </p>
            <button
              onClick={resetTest}
              className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCcw className="w-5 h-5" />
              重新测试
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;