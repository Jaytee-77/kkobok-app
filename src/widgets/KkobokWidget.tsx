import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, paddingAll, fillMaxSize } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

// Android 홈 화면 위젯. 답(점수)은 숨기고 힌트만 보여 줍니다. 누르면 앱의 '등껍질 열기'로 이동합니다.
export type KkobokWidgetProps = {
  title: string; // 예: '금전운이 수상해요' / '82점 · 맑음'
  sub: string; // 예: '눌러서 등껍질 열기' / '내일 운세는 오전 7:30에 공개'
  footer: string; // 예: '꼬복이 37살 · 연속 12일'
  bg: string;
};

const KkobokWidget = (props: KkobokWidgetProps) => {
  'widget';
  return (
    <Column modifiers={[fillMaxSize(), background(props.bg), paddingAll(16)]} verticalArrangement={{ spacedBy: 4 }}>
      <Text color="#2F6F5E" style={{ fontSize: 12, fontWeight: '700' }}>
        꼬복이 운세
      </Text>
      <Text color="#1F2A2E" style={{ fontSize: 18, fontWeight: '700' }}>
        {props.title}
      </Text>
      <Text color="#3D4845" style={{ fontSize: 13 }}>
        {props.sub}
      </Text>
      <Text color="#5C6763" style={{ fontSize: 12 }}>
        {props.footer}
      </Text>
    </Column>
  );
};

export default createWidget<KkobokWidgetProps>('KkobokWidget', KkobokWidget, {
  title: '등껍질 속에 운세가 있어요',
  sub: '눌러서 등껍질 열기',
  footer: '꼬복이 운세',
  bg: '#FBF7EE',
});
