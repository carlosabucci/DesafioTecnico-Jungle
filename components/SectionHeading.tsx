import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, fonts } from '../theme';
import ScrollFloat from './ScrollFloat';

type Props = {
  eyebrow: string;
  lines: string[];
  align?: 'left' | 'center';
  titleSize?: number;
  style?: StyleProp<ViewStyle>;
};

export default function SectionHeading({
  eyebrow,
  lines,
  align = 'left',
  titleSize = 42,
  style,
}: Props) {
  return (
    <View style={[align === 'center' && styles.center, style]}>
      <ScrollFloat
        text={`// ${eyebrow}`}
        style={styles.eyebrow}
        wordStyle={(word) => (word === '//' ? styles.eyebrowSlash : undefined)}
        containerStyle={align === 'center' && styles.centerRow}
        delayStep={25}
        distance={10}
      />
      {lines.map((line, i) => (
        <ScrollFloat
          key={i}
          text={line}
          style={[
            styles.title,
            { fontSize: titleSize, lineHeight: titleSize * 1.02 },
            i === lines.length - 1 ? styles.titleAccent : styles.titleWhite,
          ]}
          containerStyle={align === 'center' && styles.centerRow}
          delayStep={35}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
  },
  centerRow: {
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 12,
    letterSpacing: 2.4,
    color: colors.yellow,
    marginBottom: 2,
  },
  eyebrowSlash: {
    color: colors.pink,
  },
  subtitle: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 12,
    letterSpacing: 2.4,
    color: colors.yellow,
    marginBottom: 2,
  },
  title: {
    fontFamily: fonts.heading,
  },
  titleWhite: {
    color: colors.white,
  },
  titleAccent: {
    color: colors.accent,
  },
});
