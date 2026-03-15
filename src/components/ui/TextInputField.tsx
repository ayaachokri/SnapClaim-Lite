import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Animated,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import useTheme from '../../theme/useTheme';

interface TextInputFieldProps extends TextInputProps {
  label:       string;
  error?:      string;
  leftIcon?:   React.ReactNode;
  containerStyle?: ViewStyle;
}

const TextInputField: React.FC<TextInputFieldProps> = ({
  label, error, leftIcon, containerStyle, ...props
}) => {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, {
      toValue: 1, duration: 180, useNativeDriver: false,
    }).start();
    props.onFocus?.({} as any);
  };

  const onBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, {
      toValue: 0, duration: 180, useNativeDriver: false,
    }).start();
    props.onBlur?.({} as any);
  };

  const borderColor = borderAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [theme.border, theme.brand.violet],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.label, { color: theme.text3 }]}>{label}</Text>
      <Animated.View
        style={[
          styles.inputWrap,
          {
            backgroundColor: theme.surface2,
            borderColor,
          },
          error ? { borderColor: theme.brand.coral } : null,
        ]}
      >
        {leftIcon && <View style={styles.iconWrap}>{leftIcon}</View>}
        <TextInput
          {...props}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholderTextColor={theme.text3}
          style={[
            styles.input,
            { color: theme.text1 },
            leftIcon ? { paddingLeft: 0 } : null,
          ]}
        />
      </Animated.View>
      {error ? (
        <Text style={[styles.error, { color: theme.brand.coral }]}>{error}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container:  { width: '100%' },
  label: {
    fontSize:      11,
    fontWeight:    '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom:  6,
  },
  inputWrap: {
    flexDirection:  'row',
    alignItems:     'center',
    borderRadius:   12,
    borderWidth:    1.5,
    paddingHorizontal: 14,
    height:         52,
  },
  iconWrap:   { marginRight: 10 },
  input: {
    flex:       1,
    fontSize:   14,
    fontWeight: '500',
    height:     '100%',
  },
  error: {
    fontSize:   11,
    fontWeight: '600',
    marginTop:  5,
    marginLeft: 4,
  },
});

export default TextInputField;