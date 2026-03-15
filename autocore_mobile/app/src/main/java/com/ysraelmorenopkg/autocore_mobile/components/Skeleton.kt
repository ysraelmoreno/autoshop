package com.ysraelmorenopkg.autocore_mobile.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

private val ShimmerBase = Color(0xFFE4E4E7)
private val ShimmerHighlight = Color(0xFFF4F4F5)

@Composable
private fun shimmerBrush(): Brush {
    val transition = rememberInfiniteTransition(label = "shimmer")
    val offset by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "shimmer_offset",
    )

    return Brush.linearGradient(
        colors = listOf(ShimmerBase, ShimmerHighlight, ShimmerBase),
        start = Offset(offset - 500f, 0f),
        end = Offset(offset, 0f),
    )
}

@Composable
fun Skeleton(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(8.dp),
) {
    Box(
        modifier = modifier
            .clip(shape)
            .background(shimmerBrush()),
    )
}

@Composable
fun SkeletonText(
    modifier: Modifier = Modifier,
    width: Dp = Dp.Unspecified,
    height: Dp = 14.dp,
) {
    val widthModifier = if (width != Dp.Unspecified) {
        Modifier.width(width)
    } else {
        Modifier.fillMaxWidth()
    }

    Skeleton(
        modifier = modifier
            .then(widthModifier)
            .height(height),
        shape = RoundedCornerShape(4.dp),
    )
}

@Composable
fun SkeletonCircle(
    size: Dp = 40.dp,
    modifier: Modifier = Modifier,
) {
    Skeleton(
        modifier = modifier.size(size),
        shape = CircleShape,
    )
}

@Preview(showBackground = true, backgroundColor = 0xFFFFFFFF)
@Composable
private fun SkeletonPreview() {
    Column(modifier = Modifier.width(300.dp)) {
        Skeleton(
            modifier = Modifier
                .fillMaxWidth()
                .height(120.dp),
        )

        Spacer(modifier = Modifier.height(16.dp))

        Row {
            SkeletonCircle()
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                SkeletonText(width = 160.dp, height = 16.dp)
                Spacer(modifier = Modifier.height(8.dp))
                SkeletonText(height = 12.dp)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        SkeletonText(height = 12.dp)
        Spacer(modifier = Modifier.height(6.dp))
        SkeletonText(width = 200.dp, height = 12.dp)
    }
}
