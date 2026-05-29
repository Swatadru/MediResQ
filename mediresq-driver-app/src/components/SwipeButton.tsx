import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, PanResponder, Dimensions } from 'react-native';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

// The bottom sheet has 40px horizontal padding, and the cards have 48px horizontal padding.
// Total padding = 88. We subtract 88 from the screen width so it fits perfectly inside the card.
const BUTTON_WIDTH = width - 88;
const BUTTON_HEIGHT = 56;
const BUTTON_PADDING = 6;
const SWIPEABLE_DIMENSIONS = BUTTON_HEIGHT - 2 * BUTTON_PADDING;

const H_SWIPE_RANGE = BUTTON_WIDTH - 2 * BUTTON_PADDING - SWIPEABLE_DIMENSIONS;

interface SwipeButtonProps {
  onSwipeComplete: () => void;
  title: string;
  successTitle?: string;
  accentColor?: string;
}

export default function SwipeButton({ 
  onSwipeComplete, 
  title, 
  successTitle = "Confirmed", 
  accentColor = colors.primary 
}: SwipeButtonProps) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [isSwiped, setIsSwiped] = useState(false);
  
  const onSwipeCompleteRef = useRef(onSwipeComplete);
  onSwipeCompleteRef.current = onSwipeComplete;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (e, gesture) => {
        if (gesture.dx > 0 && gesture.dx <= H_SWIPE_RANGE && !isSwiped) {
          pan.setValue({ x: gesture.dx, y: 0 });
        }
      },
      onPanResponderRelease: (e, gesture) => {
        if (isSwiped) return;

        if (gesture.dx >= H_SWIPE_RANGE * 0.75) {
          setIsSwiped(true);
          Animated.spring(pan, {
            toValue: { x: H_SWIPE_RANGE, y: 0 },
            useNativeDriver: false,
            bounciness: 0,
          }).start(() => {
            onSwipeCompleteRef.current();
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            bounciness: 10,
          }).start();
        }
      },
    })
  ).current;

  const swipeTextOpacity = pan.x.interpolate({
    inputRange: [0, H_SWIPE_RANGE / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: accentColor }]}>
        
        <Animated.Text style={[styles.swipeText, { opacity: isSwiped ? 0 : swipeTextOpacity }]}>
          {title}
        </Animated.Text>
        
        {isSwiped && (
          <Text style={styles.successText}>{successTitle}</Text>
        )}

        <Animated.View
          style={[styles.knob, { transform: [{ translateX: pan.x }] }]}
          {...panResponder.panHandlers}
        >
          <Text style={[styles.arrowText, { color: accentColor }]}>{'❯❯'}</Text>
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 12,
  },
  track: {
    width: BUTTON_WIDTH,
    height: BUTTON_HEIGHT,
    borderRadius: BUTTON_HEIGHT / 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  swipeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 30, // Offset to visually center the text considering the knob
    letterSpacing: 0.5,
  },
  successText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  knob: {
    position: 'absolute',
    left: BUTTON_PADDING,
    width: SWIPEABLE_DIMENSIONS,
    height: SWIPEABLE_DIMENSIONS,
    borderRadius: SWIPEABLE_DIMENSIONS / 2,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  arrowText: {
    fontWeight: '900',
    fontSize: 18,
    marginLeft: 2,
  },
});
