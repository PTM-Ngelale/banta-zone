import React, { useRef, useEffect, ReactNode, useState } from 'react';
import { Animated, ViewProps, TextProps, AccessibilityInfo } from 'react-native';

type AnimValues = {
  opacity?: number;
  translateY?: number;
  translateX?: number;
  scale?: number;
};

type Transition = {
  type?: 'timing' | 'spring';
  duration?: number;
  delay?: number;
  stiffness?: number;
  damping?: number;
};

type MotiAnimProps = {
  from?: AnimValues;
  animate?: AnimValues;
  exit?: AnimValues;
  transition?: Transition;
  children?: ReactNode;
  style?: any;
};

function runAnim(vals: Record<string, Animated.Value>, target: AnimValues, tr: Transition = {}) {
  const { type = 'timing', duration = 300, delay = 0, stiffness = 300, damping = 20 } = tr;
  const anims: Animated.CompositeAnimation[] = [];
  (Object.keys(target) as (keyof AnimValues)[]).forEach((key) => {
    const toValue = target[key];
    if (toValue === undefined || !vals[key]) return;
    anims.push(
      type === 'spring'
        ? Animated.spring(vals[key], { toValue, stiffness, damping, useNativeDriver: true })
        : Animated.timing(vals[key], { toValue, duration, delay, useNativeDriver: true })
    );
  });
  if (anims.length) Animated.parallel(anims).start();
}

function makeVals(from?: AnimValues, anim?: AnimValues) {
  return {
    opacity: new Animated.Value(from?.opacity ?? anim?.opacity ?? 1),
    translateY: new Animated.Value(from?.translateY ?? 0),
    translateX: new Animated.Value(from?.translateX ?? 0),
    scale: new Animated.Value(from?.scale ?? anim?.scale ?? 1),
  };
}

function buildStyle(vals: ReturnType<typeof makeVals>, from?: AnimValues, anim?: AnimValues) {
  const transform: any[] = [];
  if (from?.translateY !== undefined || anim?.translateY !== undefined)
    transform.push({ translateY: vals.translateY });
  if (from?.translateX !== undefined || anim?.translateX !== undefined)
    transform.push({ translateX: vals.translateX });
  if (from?.scale !== undefined || anim?.scale !== undefined)
    transform.push({ scale: vals.scale });
  return {
    ...(from?.opacity !== undefined || anim?.opacity !== undefined ? { opacity: vals.opacity } : {}),
    ...(transform.length > 0 ? { transform } : {}),
  };
}

export function MotiView({ from, animate, exit: _exit, transition, style, children, ...rest }: MotiAnimProps & ViewProps) {
  const vals = useRef(makeVals(from, animate)).current;
  useEffect(() => {
    if (animate) runAnim(vals, animate, transition);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate?.opacity, animate?.translateY, animate?.translateX, animate?.scale]);
  return (
    <Animated.View style={[buildStyle(vals, from, animate), style]} {...rest}>
      {children}
    </Animated.View>
  );
}

export function MotiText({ from, animate, exit: _exit, transition, style, children, ...rest }: MotiAnimProps & TextProps) {
  const vals = useRef(makeVals(from, animate)).current;
  useEffect(() => {
    if (animate) runAnim(vals, animate, transition);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate?.opacity, animate?.translateY, animate?.translateX, animate?.scale]);
  return (
    <Animated.Text style={[buildStyle(vals, from, animate), style]} {...rest}>
      {children}
    </Animated.Text>
  );
}

export function AnimatePresence({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
  }, []);
  return reduced;
}
