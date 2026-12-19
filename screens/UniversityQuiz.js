import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import FarmImage from '../components/knowledgeFarm/FarmImage';
import HarvestCelebration from '../components/knowledgeFarm/HarvestCelebration';
import HeartRow from '../components/knowledgeFarm/HeartRow';
import { getDailyRunLesson } from '../data/dailyRunCurriculum.mjs';
import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';
import { CROP_STAGE_ASSETS, KNOWLEDGE_FARM_ASSETS } from '../utils/knowledgeFarmAssets';
import { nextUniversityLesson } from '../utils/universityPath.mjs';

export default function UniversityQuiz({ navigation, route }) {
  const { farm, completeLesson, loseHeart } = useKnowledgeFarm();
  const lesson = useMemo(() => {
    const requested = getDailyRunLesson(route.params?.lessonId);
    return requested || nextUniversityLesson(farm.completedLessonIds);
  }, [farm.completedLessonIds, route.params?.lessonId]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  if (!lesson) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>모든 레슨을 마쳤어요</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.primary}>
          <Text style={styles.primaryText}>농장으로 돌아가기</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  async function submit() {
    const option = lesson.quiz.options.find((item) => item.id === selected);
    if (!option) return;
    Haptics.selectionAsync();
    if (!option.correct) {
      await loseHeart();
      setFeedback('다시 생각해 보세요. 하트가 하나 줄었어요.');
      return;
    }
    const alreadyDone = farm.completedLessonIds.includes(lesson.id);
    if (!alreadyDone) {
      const result = await completeLesson(lesson.id);
      if (!result.ok && result.reason === 'no_hearts') {
        setFeedback('하트가 없어요. 내일 다시 도전해 주세요.');
        return;
      }
    }
    setDone(true);
    setFeedback(lesson.quiz.explanation);
  }

  function finish() {
    if (route.params?.returnToFarm) {
      navigation.navigate('Navigator', { screen: 'Home' });
      return;
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.close}>닫기</Text>
        </TouchableOpacity>
        <View style={styles.topRow}>
          <Text style={styles.kicker}>DAY {lesson.day}</Text>
          <HeartRow hearts={farm.hearts} size={20} />
        </View>
        <View style={styles.stageRow}>
          {CROP_STAGE_ASSETS.map((source, index) => (
            <FarmImage key={`stage-${index}`} size={54} source={source} />
          ))}
        </View>
        {done ? (
          <View style={styles.celebration}>
            <HarvestCelebration size={180} />
            <FarmImage size={64} source={KNOWLEDGE_FARM_ASSETS.crop_stage_2_sprout} />
          </View>
        ) : (
          <FarmImage size={88} source={KNOWLEDGE_FARM_ASSETS.node_active} />
        )}
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.learn}>{lesson.learn}</Text>
        <Text style={styles.question}>{lesson.quiz.question}</Text>
        {lesson.quiz.options.map((option) => (
          <TouchableOpacity
            key={option.id}
            onPress={() => setSelected(option.id)}
            style={[styles.option, selected === option.id && styles.optionSelected]}
          >
            <Text style={styles.optionText}>{option.label}</Text>
          </TouchableOpacity>
        ))}
        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
        {done ? (
          <TouchableOpacity onPress={finish} style={styles.primary}>
            <Text style={styles.primaryText}>
              {route.params?.returnToFarm ? '농장에 심으러 가기' : '학습 길로 돌아가기'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            disabled={!selected || farm.hearts <= 0}
            onPress={submit}
            style={[styles.primary, (!selected || farm.hearts <= 0) && styles.disabled]}
          >
            <Text style={styles.primaryText}>정답 확인</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  close: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 13 },
  topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  kicker: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 12 },
  stageRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  celebration: { alignItems: 'center', marginTop: 8 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 24, marginTop: 8 },
  learn: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 14, lineHeight: 21, marginTop: 10 },
  question: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 16, marginTop: 18 },
  option: {
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
    padding: 14,
  },
  optionSelected: { borderColor: COINEASY_BRAND.primary, backgroundColor: '#FFE8D4' },
  optionText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketMedium', fontSize: 14 },
  feedback: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketMedium', fontSize: 13, marginTop: 14 },
  primary: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    marginTop: 18,
    paddingVertical: 14,
  },
  primaryText: { color: '#FFF', fontFamily: 'GmarketBold', fontSize: 14 },
  disabled: { opacity: 0.45 },
});
