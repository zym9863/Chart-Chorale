import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import * as Tone from 'tone';
import { FaPlay, FaStop, FaMusic, FaVolumeUp } from 'react-icons/fa';

function App() {
  const [data, setData] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentInput, setCurrentInput] = useState('');
  const [volume, setVolume] = useState(0.7);
  const chartRef = useRef(null);

  // 数据到音乐的映射函数
  const dataToMusic = (value) => {
    // 音高映射 (0-100 -> C4-C5)
    const pitchScale = d3.scaleLinear()
      .domain([0, 100])
      .range(['C4', 'C5']);
    
    // 音量映射 (0-100 -> 0.3-1.0)
    const volumeScale = d3.scaleLinear()
      .domain([0, 100])
      .range([0.3, 1.0]);
    
    // 节奏映射 (0-100 -> 8n-16n)
    const rhythmScale = d3.scaleQuantize()
      .domain([0, 100])
      .range(['16n', '8n', '4n']);

    return {
      note: pitchScale(value),
      volume: volumeScale(value) * volume,
      duration: rhythmScale(value)
    };
  };

  // 播放音乐
  const playMusic = async () => {
    if (!isPlaying && data.length > 0) {
      await Tone.start();
      const synth = new Tone.Synth({
        oscillator: {
          type: 'sine'
        },
        envelope: {
          attack: 0.1,
          decay: 0.2,
          sustain: 0.3,
          release: 1
        }
      }).toDestination();
      setIsPlaying(true);

      // 创建动画函数
      const animateBar = (index) => {
        d3.select(chartRef.current)
          .selectAll('.piano-key')
          .filter((d, i) => i === index)
          .transition()
          .duration(200)
          .attr('fill', '#FFD700')
          .transition()
          .duration(200)
          .attr('fill', '#6A5ACD');
      };

      const sequence = new Tone.Sequence(
        (time, { note, volume, duration, index }) => {
          synth.volume.value = Tone.gainToDb(volume);
          synth.triggerAttackRelease(note, duration, time);
          Tone.Draw.schedule(() => animateBar(index), time);
        },
        data.map((d, i) => ({ ...dataToMusic(d), index: i })),
        '4n'
      );

      Tone.Transport.start();
      sequence.start();
    } else {
      Tone.Transport.stop();
      setIsPlaying(false);
    }
  };

  // 渲染图表
  useEffect(() => {
    if (data.length === 0) return;

    // 清除旧图表
    d3.select(chartRef.current).selectAll('*').remove();

    // 设置图表尺寸
    const width = chartRef.current.clientWidth;
    const height = chartRef.current.clientHeight;
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };

    // 创建SVG
    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('class', 'bg-opacity-10 backdrop-blur-sm');

    // 设置比例尺
    const x = d3.scaleBand()
      .domain(d3.range(data.length))
      .range([margin.left, width - margin.right])
      .padding(0.1);

    const y = d3.scaleLinear()
      .domain([0, 100])
      .range([height - margin.bottom, margin.top]);

    // 绘制钢琴键形状的柱状图
    const bars = svg.selectAll('.piano-key')
      .data(data)
      .join('g')
      .attr('class', 'piano-key-group');

    bars.append('rect')
      .attr('class', 'piano-key')
      .attr('x', (d, i) => x(i))
      .attr('y', d => y(d))
      .attr('width', x.bandwidth())
      .attr('height', d => y(0) - y(d))
      .attr('fill', '#6A5ACD')
      .attr('rx', 4)
      .attr('ry', 4)
      .style('filter', 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))');

    // 添加装饰线
    bars.append('line')
      .attr('x1', (d, i) => x(i))
      .attr('x2', (d, i) => x(i) + x.bandwidth())
      .attr('y1', d => y(d) - 2)
      .attr('y2', d => y(d) - 2)
      .attr('stroke', '#C0C0C0')
      .attr('stroke-width', 1)
      .attr('opacity', 0.5);

    // 添加坐标轴
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .attr('class', 'axis')
      .call(d3.axisBottom(x))
      .style('color', '#C0C0C0');

    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .attr('class', 'axis')
      .call(d3.axisLeft(y))
      .style('color', '#C0C0C0');
  }, [data]);

  // 添加数据
  const addData = () => {
    const value = parseFloat(currentInput);
    if (!isNaN(value) && value >= 0 && value <= 100) {
      setData([...data, value]);
      setCurrentInput('');
    }
  };

  // 使用示例数据
  const useExampleData = () => {
    setData([20, 40, 60, 80, 70, 50, 30]);
  };

  // 批量数据输入处理
  const handleBatchInput = (e) => {
    const text = e.target.value;
    const values = text.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v) && v >= 0 && v <= 100);
    if (values.length > 0) {
      setData(values);
    }
  };

  // 文件导入处理
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        const values = text.split(/[\n,]/).map(v => parseFloat(v.trim())).filter(v => !isNaN(v) && v >= 0 && v <= 100);
        if (values.length > 0) {
          setData(values);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1A1A2E] via-[#2A2A4E] to-[#1A1A2E] py-6 flex flex-col justify-center sm:py-12 transition-all duration-500">
      <div className="relative py-3 sm:max-w-xl sm:mx-auto">
        <div className="relative px-4 py-10 bg-opacity-10 backdrop-blur-sm bg-white/5 shadow-xl sm:rounded-3xl sm:p-20 border border-gray-800/30 hover:border-gray-700/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10">
          <div className="max-w-md mx-auto">
            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold text-center mb-8 bg-gradient-to-r from-[#FFD700] to-[#C0C0C0] text-transparent bg-clip-text tracking-wider font-['Bebas_Neue_Pro']">CHART CHORALE</h1>
              
              {/* 数据输入区域 */}
              <div className="space-y-4">
                <div className="flex gap-4">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    className="mt-1 block w-full rounded-md bg-opacity-10 backdrop-blur-sm bg-white/5 border-gray-600/50 text-gray-300 focus:border-[#6A5ACD] focus:ring-2 focus:ring-[#6A5ACD] focus:ring-opacity-50 transition-all duration-300 hover:border-gray-500 placeholder-gray-500"
                    placeholder="输入数值 (0-100)"
                  />
                  <button
                    onClick={addData}
                    className="px-4 py-2 bg-gradient-to-r from-[#6A5ACD] to-[#8A7AED] text-white rounded-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#6A5ACD] focus:ring-offset-2 focus:ring-offset-[#1A1A2E] transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20"
                  >
                    添加
                  </button>
                </div>

                <textarea
                  className="mt-1 block w-full rounded-md bg-opacity-10 backdrop-blur-sm bg-white/5 border-gray-600/50 text-gray-300 focus:border-[#6A5ACD] focus:ring-2 focus:ring-[#6A5ACD] focus:ring-opacity-50 transition-all duration-300 hover:border-gray-500 placeholder-gray-500"
                  placeholder="批量输入数据，用逗号分隔 (例如: 20,40,60)"
                  rows="3"
                  onChange={handleBatchInput}
                />

                <div className="flex flex-col gap-2">
                  <label className="block text-sm font-medium text-gray-300 font-['IBM_Plex_Sans']">
                    导入数据文件 (CSV/TXT)
                  </label>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[#6A5ACD] file:text-white hover:file:bg-opacity-90 transition-all duration-300"
                  />
                </div>

                <button
                  onClick={useExampleData}
                  className="w-full px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-[#1A1A2E] transition-all duration-300 flex items-center justify-center gap-2 group"
                >
                  <FaMusic className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                  使用示例数据
                </button>

                {/* 音量控制 */}
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-300 font-['IBM_Plex_Sans'] flex items-center gap-2">
                    <FaVolumeUp className="w-4 h-4" />
                    音量
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-700/50 rounded-lg appearance-none cursor-pointer hover:bg-gray-600/50 transition-all duration-300"
                  />
                </div>
              </div>

              {/* 图表显示区域 */}
              <div ref={chartRef} className="mt-6 h-64 bg-opacity-10 backdrop-blur-sm bg-white/5 rounded-lg p-4 border border-gray-800/30 hover:border-gray-700/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10">
              </div>

              {/* 音乐控制面板 */}
              <div className="mt-6 flex justify-center">
                <button
                  onClick={playMusic}
                  className={`px-6 py-3 ${isPlaying ? 'bg-gradient-to-r from-[#FF2400] to-[#FF4500]' : 'bg-gradient-to-r from-[#6A5ACD] to-[#8A7AED]'} text-white rounded-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1A1A2E] ${isPlaying ? 'focus:ring-[#FF2400]' : 'focus:ring-[#6A5ACD]'} transition-all duration-300 flex items-center gap-2 transform hover:scale-105 hover:shadow-lg`}
                >
                  {isPlaying ? <FaStop className="w-4 h-4" /> : <FaPlay className="w-4 h-4" />}
                  {isPlaying ? '停止' : '播放'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
