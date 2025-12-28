import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Animated,
  Dimensions,
  PanResponder,
  Modal,
  Alert,
  Easing,
  Platform,
} from 'react-native';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = height * 0.65;
const SWIPE_THRESHOLD = width * 0.25;

export default function CoupleCardGame() {
  // State untuk game
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState({ player1: 0, player2: 0 });
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [timer, setTimer] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('romance');

  // Animations
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Pertanyaan berdasarkan kategori
  const questions = {
    romance: [
      {
        id: 1,
        question: "Apa momen paling romantis yang pernah kita alami bersama?",
        category: "💖 Romance",
        level: "Easy",
        points: 10,
      },
      {
        id: 2,
        question: "Jika kita bisa jalan-jalan ke mana saja di dunia, di mana tempat impianmu?",
        category: "🌍 Adventure",
        level: "Medium",
        points: 15,
      },
      {
        id: 3,
        question: "Apa hal kecil yang selalu kamu perhatikan dari diri saya?",
        category: "👀 Attention",
        level: "Hard",
        points: 20,
      },
      {
        id: 4,
        question: "Bagaimana kamu mendeskripsikan chemistry kita dalam 3 kata?",
        category: "⚡ Chemistry",
        level: "Medium",
        points: 15,
      },
      {
        id: 5,
        question: "Apa impian terbesar yang ingin kita capai bersama?",
        category: "🎯 Future",
        level: "Hard",
        points: 20,
      },
      {
        id: 6,
        question: "Kualitas apa yang paling kamu sukai dari saya?",
        category: "💕 Qualities",
        level: "Easy",
        points: 10,
      },
      {
        id: 7,
        question: "Jika kita punya lagu tema, lagu apa yang akan kamu pilih?",
        category: "🎵 Music",
        level: "Medium",
        points: 15,
      },
      {
        id: 8,
        question: "Apa kenangan bersama yang paling sering membuatmu tersenyum?",
        category: "😊 Memories",
        level: "Easy",
        points: 10,
      },
    ],
    deep: [
      {
        id: 9,
        question: "Apa ketakutan terbesar kamu tentang hubungan kita?",
        category: "💭 Deep",
        level: "Hard",
        points: 25,
      },
      {
        id: 10,
        question: "Bagaimana kita bisa saling mendukung lebih baik lagi?",
        category: "🤝 Support",
        level: "Medium",
        points: 15,
      },
      {
        id: 11,
        question: "Apa pelajaran terpenting yang kamu dapat dari hubungan ini?",
        category: "📚 Lessons",
        level: "Hard",
        points: 25,
      },
      {
        id: 12,
        question: "Apa yang membuat kamu merasa paling dicintai?",
        category: "❤️ Love Language",
        level: "Medium",
        points: 15,
      },
    ],
    fun: [
      {
        id: 13,
        question: "Jika kita jadi karakter di film, film apa dan siapa kita?",
        category: "🎬 Movies",
        level: "Easy",
        points: 10,
      },
      {
        id: 14,
        question: "Aktivitas gila apa yang ingin kita coba bersama?",
        category: "🤪 Fun",
        level: "Medium",
        points: 15,
      },
      {
        id: 15,
        question: "Kalau kita bisa bertukar kehidupan sehari, apa yang akan kamu lakukan?",
        category: "🔄 Switch",
        level: "Hard",
        points: 20,
      },
      {
        id: 16,
        question: "Apa lelucon atau kebiasaan saya yang paling membuatmu tertawa?",
        category: "😂 Humor",
        level: "Easy",
        points: 10,
      },
    ],
  };

  // Initialize game
  const initializeGame = (category) => {
    const selectedQuestions = [...questions[category]];
    const shuffled = selectedQuestions.sort(() => 0.5 - Math.random()).slice(0, 8);
    
    setCards(shuffled);
    setCurrentIndex(0);
    setScore({ player1: 0, player2: 0 });
    setCurrentPlayer(Math.random() > 0.5 ? 1 : 2);
    setShowAnswer(false);
    setGameStarted(true);
    setGameCompleted(false);
    setTimer(30);
    setTimerRunning(true);
    
    // Reset animations
    translateX.setValue(0);
    translateY.setValue(0);
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Timer effect
  useEffect(() => {
    let interval;
    if (timerRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      handleTimeOut();
    }
    return () => clearInterval(interval);
  }, [timerRunning, timer]);

  const handleTimeOut = () => {
    setTimerRunning(false);
    Alert.alert(
      "Waktu Habis! ⏰",
      `Giliran Player ${currentPlayer} selesai. Waktunya ganti player!`,
      [
        {
          text: "Lanjut",
          onPress: () => switchPlayer(),
        },
      ]
    );
  };

  const switchPlayer = () => {
    setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    setTimer(30);
    setTimerRunning(true);
    setShowAnswer(false);
    
    // Reset card position
    translateX.setValue(0);
    translateY.setValue(0);
  };

  const handleAnswer = (correct) => {
    if (!timerRunning) return;
    
    setTimerRunning(false);
    setShowAnswer(true);
    
    // Update score
    const points = cards[currentIndex].points;
    if (correct) {
      setScore(prev => ({
        ...prev,
        [`player${currentPlayer}`]: prev[`player${currentPlayer}`] + points
      }));
      
      // Success animation
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.elastic(1),
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
    
    // Move to next card after delay
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setShowAnswer(false);
        setTimer(30);
        setTimerRunning(true);
        translateX.setValue(0);
        translateY.setValue(0);
      } else {
        setGameCompleted(true);
        setTimerRunning(false);
      }
    }, 2000);
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      translateX.setValue(gesture.dx);
      translateY.setValue(gesture.dy);
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > SWIPE_THRESHOLD) {
        // Swipe right - correct answer
        swipeCard('right');
      } else if (gesture.dx < -SWIPE_THRESHOLD) {
        // Swipe left - skip/pass
        swipeCard('left');
      } else {
        // Return to center
        Animated.parallel([
          Animated.spring(translateX, {
            toValue: 0,
            friction: 5,
            useNativeDriver: true,
          }),
          Animated.spring(translateY, {
            toValue: 0,
            friction: 5,
            useNativeDriver: true,
          }),
        ]).start();
      }
    },
  });

  const swipeCard = (direction) => {
    const x = direction === 'right' ? width : -width;
    
    Animated.timing(translateX, {
      toValue: x,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      if (direction === 'right') {
        handleAnswer(true);
      } else {
        handleAnswer(false);
      }
    });
  };

  const getCardStyle = () => {
    const rotate = translateX.interpolate({
      inputRange: [-width, 0, width],
      outputRange: ['-10deg', '0deg', '10deg'],
    });

    const opacity = translateX.interpolate({
      inputRange: [-width, 0, width],
      outputRange: [0.5, 1, 0.5],
    });

    return {
      transform: [
        { translateX },
        { translateY },
        { rotate },
        { scale: scaleAnim },
      ],
      opacity,
    };
  };

  const getRotateStyle = () => {
    const rotate = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return {
      transform: [{ rotate }],
    };
  };

  const renderCard = () => {
    if (!cards[currentIndex]) return null;

    const card = cards[currentIndex];
    const isHard = card.level === 'Hard';

    return (
      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.card, getCardStyle()]}
      >
        <View style={[
          styles.cardGradient,
          isHard ? styles.hardGradient : styles.normalGradient
        ]}>
          <View style={styles.cardHeader}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{card.category}</Text>
            </View>
            <View style={[styles.levelBadge, isHard && styles.levelHard]}>
              <Text style={styles.levelText}>{card.level}</Text>
              <Text style={styles.pointsText}>🎯 {card.points} pts</Text>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardNumber}>#{card.id}</Text>
            <Text style={styles.questionText}>{card.question}</Text>
            
            <View style={styles.timerContainer}>
              <View style={[styles.timerBar, { width: `${(timer / 30) * 100}%` }]} />
              <Text style={styles.timerText}>⏱️ {timer}s</Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <Text style={styles.playerTurn}>
              Giliran: Player {currentPlayer} 🎮
            </Text>
            <Text style={styles.instruction}>
              👉 Swipe kanan untuk jawab | 👈 Swipe kiri untuk skip
            </Text>
          </View>
        </View>

        {showAnswer && (
          <Animated.View style={[styles.answerOverlay, getRotateStyle()]}>
            <View style={styles.answerGradient}>
              <Text style={styles.answerText}>✨ Jawaban Terekam! ✨</Text>
              <Text style={styles.answerPoints}>
                +{card.points} points untuk Player {currentPlayer}
              </Text>
            </View>
          </Animated.View>
        )}
      </Animated.View>
    );
  };

  const renderStartScreen = () => (
    <View style={styles.startContainer}>
      <ScrollView 
        contentContainerStyle={styles.startScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.startContent}>
          <Text style={styles.title}>💑 Couple Card Game</Text>
          <Text style={styles.subtitle}>
            Permainan untuk mengenal pasangan lebih dalam
          </Text>

          <View style={styles.features}>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>💖</Text>
              <Text style={styles.featureText}>Pertanyaan Romantis</Text>
            </View>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>🎯</Text>
              <Text style={styles.featureText}>System Poin</Text>
            </View>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>⏱️</Text>
              <Text style={styles.featureText}>Timer 30 Detik</Text>
            </View>
          </View>

          <View style={styles.categorySelection}>
            <Text style={styles.sectionTitle}>Pilih Kategori:</Text>
            {['romance', 'deep', 'fun'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  selectedCategory === cat && styles.categorySelected,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={styles.categoryButtonText}>
                  {cat === 'romance' ? '💖 Romance' : 
                   cat === 'deep' ? '💭 Deep Talk' : '😂 Fun'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => initializeGame(selectedCategory)}
          >
            <View style={styles.startButtonGradient}>
              <Text style={styles.startButtonText}>🎮 Mulai Permainan</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rulesButton}
            onPress={() => setShowRules(true)}
          >
            <Text style={styles.rulesButtonText}>📖 Lihat Aturan Permainan</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  const renderGameScreen = () => (
    <View style={styles.gameContainer}>
      <View style={styles.safeArea}>
        {/* Header dengan score */}
        <View style={styles.header}>
          <View style={styles.scoreContainer}>
            <View style={[styles.scoreCard, currentPlayer === 1 && styles.activePlayer]}>
              <Text style={styles.scoreLabel}>Player 1</Text>
              <Text style={styles.scoreValue}>🏆 {score.player1}</Text>
            </View>
            
            <View style={styles.vsContainer}>
              <Text style={styles.vsText}>VS</Text>
            </View>
            
            <View style={[styles.scoreCard, currentPlayer === 2 && styles.activePlayer]}>
              <Text style={styles.scoreLabel}>Player 2</Text>
              <Text style={styles.scoreValue}>🏆 {score.player2}</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Kartu: {currentIndex + 1}/{cards.length}
            </Text>
            <View style={styles.progressBar}>
              <View style={[
                styles.progressFill,
                { width: `${((currentIndex + 1) / cards.length) * 100}%` }
              ]} />
            </View>
          </View>
        </View>

        {/* Main Game Area */}
        <View style={styles.gameArea}>
          {cards.length > 0 ? renderCard() : (
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>Memuat kartu...</Text>
            </View>
          )}
          
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.skipButton]}
              onPress={() => swipeCard('left')}
            >
              <Text style={styles.actionButtonText}>⏭️ Skip</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.answerButton]}
              onPress={() => swipeCard('right')}
            >
              <Text style={styles.actionButtonText}>✅ Jawab</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.hintText}>
            💡 Jawab dengan jujur dan mendalam untuk poin maksimal!
          </Text>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlButtons}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => switchPlayer()}
            disabled={!timerRunning}
          >
            <Text style={styles.controlButtonText}>🔄 Ganti Player</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.controlButton, styles.restartButton]}
            onPress={() => setGameStarted(false)}
          >
            <Text style={styles.controlButtonText}>🏠 Menu Utama</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderRulesModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showRules}
      onRequestClose={() => setShowRules(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>📖 Aturan Permainan</Text>
            
            <View style={styles.ruleItem}>
              <Text style={styles.ruleNumber}>1</Text>
              <Text style={styles.ruleText}>
                Permainan dimainkan oleh 2 player (pasangan)
              </Text>
            </View>
            
            <View style={styles.ruleItem}>
              <Text style={styles.ruleNumber}>2</Text>
              <Text style={styles.ruleText}>
                Setiap player mendapat giliran 30 detik untuk menjawab
              </Text>
            </View>
            
            <View style={styles.ruleItem}>
              <Text style={styles.ruleNumber}>3</Text>
              <Text style={styles.ruleText}>
                Swipe kartu ke kanan untuk jawab, ke kiri untuk skip
              </Text>
            </View>
            
            <View style={styles.ruleItem}>
              <Text style={styles.ruleNumber}>4</Text>
              <Text style={styles.ruleText}>
                Poin berdasarkan level: Easy (10), Medium (15), Hard (20-25)
              </Text>
            </View>
            
            <View style={styles.ruleItem}>
              <Text style={styles.ruleNumber}>5</Text>
              <Text style={styles.ruleText}>
                Jawab dengan jujur dan mendalam untuk hubungan yang lebih kuat
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowRules(false)}
            >
              <Text style={styles.closeButtonText}>Mengerti, Let's Play! 🎮</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderCompletionModal = () => (
    <Modal
      animationType="fade"
      transparent={true}
      visible={gameCompleted}
      onRequestClose={() => setGameCompleted(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.completionModal}>
          <View style={styles.completionGradient}>
            <Text style={styles.completionTitle}>🎉 Game Selesai! 🎉</Text>
            
            <View style={styles.finalScore}>
              <View style={styles.finalScoreCard}>
                <Text style={styles.finalPlayer}>Player 1</Text>
                <Text style={styles.finalScoreValue}>{score.player1} pts</Text>
                {score.player1 > score.player2 && (
                  <Text style={styles.winnerBadge}>👑 Pemenang!</Text>
                )}
              </View>
              
              <Text style={styles.finalVS}>VS</Text>
              
              <View style={styles.finalScoreCard}>
                <Text style={styles.finalPlayer}>Player 2</Text>
                <Text style={styles.finalScoreValue}>{score.player2} pts</Text>
                {score.player2 > score.player1 && (
                  <Text style={styles.winnerBadge}>👑 Pemenang!</Text>
                )}
              </View>
            </View>
            
            {score.player1 === score.player2 && (
              <View style={styles.drawContainer}>
                <Text style={styles.drawText}>🤝 SERI! Hubungan kalian seimbang!</Text>
              </View>
            )}
            
            <Text style={styles.completionMessage}>
              Terima kasih sudah bermain! 💖
              {"\n"}Semoga hubungan kalian semakin kuat!
            </Text>
            
            <View style={styles.completionButtons}>
              <TouchableOpacity
                style={styles.playAgainButton}
                onPress={() => {
                  setGameCompleted(false);
                  initializeGame(selectedCategory);
                }}
              >
                <Text style={styles.playAgainText}>🎮 Main Lagi</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.homeButton}
                onPress={() => {
                  setGameCompleted(false);
                  setGameStarted(false);
                }}
              >
                <Text style={styles.homeButtonText}>🏠 Menu Utama</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      {!gameStarted ? renderStartScreen() : renderGameScreen()}
      
      {renderRulesModal()}
      {renderCompletionModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  
  // Start Screen Styles
  startContainer: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  startScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  startContent: {
    padding: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 40,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 40,
  },
  feature: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 8,
    color: '#fff',
  },
  featureText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
    fontWeight: '600',
  },
  categorySelection: {
    width: '100%',
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#fff',
    marginBottom: 20,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  categoryButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categorySelected: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: '#fff',
  },
  categoryButtonText: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  startButton: {
    width: '100%',
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonGradient: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#FF6B8B',
  },
  startButtonText: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  rulesButton: {
    padding: 15,
    marginTop: 10,
  },
  rulesButtonText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textDecorationLine: 'underline',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  
  // Game Screen Styles
  gameContainer: {
    flex: 1,
    backgroundColor: '#0f0c29',
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  header: {
    padding: 20,
    backgroundColor: '#0f0c29',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activePlayer: {
    borderColor: '#00C9FF',
    backgroundColor: 'rgba(0, 201, 255, 0.2)',
  },
  scoreLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 5,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  scoreValue: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  vsContainer: {
    paddingHorizontal: 20,
  },
  vsText: {
    fontSize: 24,
    color: '#FF6B8B',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressText: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#00C9FF',
  },
  
  // Game Area
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#0f0c29',
  },
  loadingCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#5D3FD3',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 20,
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  cardGradient: {
    flex: 1,
    padding: 25,
    justifyContent: 'space-between',
  },
  normalGradient: {
    backgroundColor: '#5D3FD3',
  },
  hardGradient: {
    backgroundColor: '#FF6B8B',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignItems: 'center',
  },
  levelHard: {
    backgroundColor: 'rgba(255,107,139,0.3)',
  },
  levelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  pointsText: {
    color: '#fff',
    fontSize: 11,
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  cardNumber: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  questionText: {
    fontSize: 26,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 36,
    fontWeight: '600',
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  timerContainer: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 20,
  },
  timerBar: {
    height: '100%',
    position: 'absolute',
    left: 0,
    backgroundColor: '#00C9FF',
  },
  timerText: {
    position: 'absolute',
    width: '100%',
    textAlign: 'center',
    lineHeight: 40,
    color: '#fff',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  cardFooter: {
    alignItems: 'center',
  },
  playerTurn: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  instruction: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  answerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#34C759',
  },
  answerText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  answerPoints: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    marginTop: 40,
    marginBottom: 20,
  },
  actionButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginHorizontal: 10,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  skipButton: {
    backgroundColor: '#FF6B8B',
  },
  answerButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  hintText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  
  // Control Buttons
  controlButtons: {
    flexDirection: 'row',
    padding: 20,
    justifyContent: 'space-around',
    backgroundColor: '#0f0c29',
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  restartButton: {
    backgroundColor: 'rgba(255,107,139,0.2)',
    borderColor: '#FF6B8B',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 30,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#333',
    marginBottom: 25,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 15,
  },
  ruleNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#5D3FD3',
    marginRight: 15,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  ruleText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  closeButton: {
    backgroundColor: '#5D3FD3',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  
  // Completion Modal
  completionModal: {
    width: '90%',
    borderRadius: 30,
    overflow: 'hidden',
  },
  completionGradient: {
    padding: 30,
    backgroundColor: '#FF6B8B',
  },
  completionTitle: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  finalScore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  finalScoreCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  finalPlayer: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 10,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  finalScoreValue: {
    fontSize: 36,
    color: '#fff',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  finalVS: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '700',
    marginHorizontal: 20,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  },
  winnerBadge: {
    fontSize: 14,
    color: '#FFD700',
    marginTop: 10,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  drawContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
  },
  drawText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  completionMessage: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  completionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  playAgainButton: {
    backgroundColor: '#34C759',
    padding: 18,
    borderRadius: 20,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  playAgainText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
  homeButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 18,
    borderRadius: 20,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  homeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'Roboto',
  },
});