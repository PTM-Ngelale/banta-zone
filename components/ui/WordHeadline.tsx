import { View, Text } from 'react-native';
import { MotiText, useReducedMotion } from '@/components/moti-compat';
import { DURATION_ENTER } from '@/constants/tokens';

interface WordHeadlineProps {
  text: string;
  className?: string;
  style?: object;
}

export function WordHeadline({ text, className = '', style }: WordHeadlineProps) {
  const reduced = useReducedMotion();
  const words = text.split(' ');

  return (
    <View className="flex-row flex-wrap" style={{ rowGap: 4 }}>
      {words.map((word, i) => (
        <MotiText
          key={i}
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 40 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: 'timing',
            duration: DURATION_ENTER,
            delay: (i * 100),
          }}
          className={className}
          style={[{ marginRight: 8 }, style]}
        >
          {word}
        </MotiText>
      ))}
    </View>
  );
}
