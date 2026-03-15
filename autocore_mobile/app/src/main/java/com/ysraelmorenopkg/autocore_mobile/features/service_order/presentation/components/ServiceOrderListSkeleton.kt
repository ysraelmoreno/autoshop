package com.ysraelmorenopkg.autocore_mobile.features.service_order.presentation.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.ysraelmorenopkg.autocore_mobile.components.Card
import com.ysraelmorenopkg.autocore_mobile.components.Skeleton
import com.ysraelmorenopkg.autocore_mobile.components.SkeletonText

@Composable
private fun ServiceOrderCardSkeleton(modifier: Modifier = Modifier) {
    Card(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                SkeletonText(width = 80.dp, height = 14.dp)
                Spacer(modifier = Modifier.weight(1f))
                Skeleton(
                    modifier = Modifier
                        .width(80.dp)
                        .height(22.dp),
                )
            }
            Spacer(modifier = Modifier.height(10.dp))
            SkeletonText(height = 13.dp)
            Spacer(modifier = Modifier.height(10.dp))
            Row(modifier = Modifier.fillMaxWidth()) {
                SkeletonText(width = 50.dp, height = 12.dp)
                Spacer(modifier = Modifier.weight(1f))
                SkeletonText(width = 70.dp, height = 14.dp)
            }
        }
    }
}

@Composable
fun ServiceOrderListSkeleton(modifier: Modifier = Modifier, count: Int = 5) {
    Column(modifier = modifier.padding(horizontal = 16.dp)) {
        repeat(count) { i ->
            if (i > 0) Spacer(modifier = Modifier.height(10.dp))
            ServiceOrderCardSkeleton()
        }
    }
}

@Preview(showBackground = true, backgroundColor = 0xFFFFFFFF)
@Composable
private fun ServiceOrderListSkeletonPreview() {
    ServiceOrderListSkeleton()
}
